import { createHmac } from "node:crypto";
import { callbackTimes, interests, normalizePhone, utmFields, type LeadField } from "../../lead-fields";

export const runtime = "nodejs";
export const maxDuration = 25;

const maxBody = 4096;
const maxRequestsPerMinute = 40;
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const control = /\p{Cc}/u;
const campaignTag = /^[a-z0-9_.~-]{1,80}$/i;
const htmlEmail = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)*$/i;
let minute = 0;
let requests = 0;

function reply(status: number, code: string, fields?: LeadField[], retryAfter?: number) {
  const headers: Record<string, string> = { "Cache-Control": "no-store" };
  if (retryAfter) headers["Retry-After"] = String(retryAfter);
  return Response.json({ code, ...(fields ? { fields } : {}) }, { status, headers });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === "object" && !Array.isArray(value));
}

async function readInput(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) throw new Error("Missing body");
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let size = 0;
  let json = "";
  try {
    while (true) {
      const next = await reader.read();
      if (next.done) break;
      size += next.value.byteLength;
      if (size > maxBody) {
        await reader.cancel();
        throw new RangeError("Body too large");
      }
      json += decoder.decode(next.value, { stream: true });
    }
    return JSON.parse(json + decoder.decode()) as unknown;
  } finally {
    reader.releaseLock();
  }
}

function clean(value: unknown, max: number) {
  return typeof value === "string" && value.length <= max && !control.test(value) ? value.trim() : null;
}

async function saveLead(endpoint: string, secret: string, payload: string) {
  const issued = Date.now();
  const signature = createHmac("sha256", secret).update(`${issued}.${payload}`).digest("hex");
  const signal = AbortSignal.timeout(15_000);
  let response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ issued, payload, signature }),
    redirect: "manual",
    cache: "no-store",
    signal,
  });

  // Content Service serves its response at a one-time Google URL. Fetch only its
  // output as a GET, never send the signed envelope through a redirect.
  if (response.status === 302 || response.status === 303) {
    const location = response.headers.get("location");
    if (!location) throw new Error("Missing response URL");
    const redirect = new URL(location);
    if (redirect.origin !== "https://script.googleusercontent.com" || redirect.pathname !== "/macros/echo" || redirect.username || redirect.password) {
      throw new Error("Unexpected response URL");
    }
    response = await fetch(redirect, { redirect: "error", cache: "no-store", signal });
  }
  if (!response.ok) throw new Error("Upstream unavailable");
  return response.json() as Promise<unknown>;
}

export async function POST(request: Request) {
  if (process.env.BIRTHWAVE_LEADS_ENABLED !== "true") return reply(503, "unavailable");
  const origin = process.env.BIRTHWAVE_LEADS_ORIGIN;
  const endpoint = process.env.BIRTHWAVE_APPS_SCRIPT_URL;
  const secret = process.env.BIRTHWAVE_LEADS_SECRET;
  if (!origin || !endpoint || !/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(endpoint) || !secret || !/^[0-9a-f]{64}$/.test(secret)) {
    return reply(503, "unavailable");
  }
  const fetchSite = request.headers.get("sec-fetch-site");
  if (request.headers.get("origin") !== origin || (fetchSite && fetchSite !== "same-origin")) return reply(403, "forbidden");
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") return reply(415, "invalid");
  if (Number(request.headers.get("content-length")) > maxBody) return reply(413, "invalid");

  // A per-instance burst guard. Apps Script applies persistent limits for writes
  // across all Vercel instances. Neither layer uses IP addresses.
  const currentMinute = Math.floor(Date.now() / 60_000);
  if (minute !== currentMinute) {
    minute = currentMinute;
    requests = 0;
  }
  if (++requests > maxRequestsPerMinute) return reply(429, "rate_limited", undefined, 60);

  let input: unknown;
  try {
    input = await readInput(request);
  } catch (error) {
    return reply(error instanceof RangeError ? 413 : 400, "invalid");
  }
  if (!isRecord(input) || typeof input.id !== "string" || !uuid.test(input.id) || !["Hero Form", "Bottom Form"].includes(input.location as string)) {
    return reply(400, "invalid");
  }

  const name = clean(input.name, 120);
  const rawPhone = clean(input.phone, 30);
  const phone = rawPhone ? normalizePhone(rawPhone) : null;
  const email = clean(input.email, 254);
  const fields: LeadField[] = [];
  if (!name) fields.push("name");
  if (!phone) fields.push("phone");
  if (email === null || (email && !htmlEmail.test(email))) fields.push("email");
  if (input.consent !== true) fields.push("consent");
  if (fields.length) return reply(400, "invalid", fields);
  if (typeof input.interest !== "string" || (input.interest && !interests.includes(input.interest))
    || typeof input.callback !== "string" || (input.callback && !callbackTimes.includes(input.callback))) {
    return reply(400, "invalid");
  }

  const utm: Record<string, string> = {};
  if (process.env.BIRTHWAVE_LEADS_UTM_ENABLED === "true" && isRecord(input.utm)) {
    for (const key of utmFields) {
      const value = input.utm[key];
      if (typeof value === "string" && campaignTag.test(value)) utm[key] = value;
    }
  }
  const payload = JSON.stringify({
    id: input.id, location: input.location, name, phone, email,
    interest: input.interest, callback: input.callback, consent: true, utm,
  });

  try {
    const result = await saveLead(endpoint, secret, payload);
    if (isRecord(result) && result.code === "saved" && result.id === input.id) return reply(200, "saved");
    if (isRecord(result) && result.code === "duplicate") return reply(409, "duplicate");
    if (isRecord(result) && result.code === "rate_limited") return reply(429, "rate_limited", undefined, 600);
  } catch {
    // Never log the body, upstream response, URL, or exception for this route.
  }
  return reply(503, "unavailable");
}
