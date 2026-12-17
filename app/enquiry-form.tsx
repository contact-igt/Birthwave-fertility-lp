"use client";

import { type FormEvent, useRef, useState, useSyncExternalStore } from "react";
import { submitDemoEnquiry } from "./demo-submission";
import { Icon } from "./icons";
import { privacy } from "./links";
import { callbackTimes, fieldMessages, interests, normalizePhone, utmFields, type LeadField } from "./lead-fields";

type Field = LeadField;
type Errors = Partial<Record<Field, string>>;

function validate(form: HTMLFormElement): Errors {
  const name = form.elements.namedItem("name") as HTMLInputElement;
  const phone = form.elements.namedItem("phone") as HTMLInputElement;
  const email = form.elements.namedItem("email") as HTMLInputElement;
  const consent = form.elements.namedItem("consent") as HTMLInputElement;
  const errors: Errors = {};

  if (!name.value.trim()) errors.name = fieldMessages.name;
  if (!normalizePhone(phone.value)) errors.phone = fieldMessages.phone;
  if (email.validity.typeMismatch) errors.email = fieldMessages.email;
  if (!consent.checked) errors.consent = fieldMessages.consent;
  return errors;
}

const subscribe = () => () => {};

export function EnquiryForm({ id, title, confirmationPath, live = false, tracking = false }: {
  id: "hero-form" | "booking-form"; title: string; confirmationPath: string; live?: boolean; tracking?: boolean;
}) {
  const Heading = id === "hero-form" ? "h2" : "h3";
  const hydrated = useSyncExternalStore(subscribe, () => true, () => false);
  const [errors, setErrors] = useState<Errors>({});
  const [pending, setPending] = useState(false);
  const [failure, setFailure] = useState("");
  const [saved, setSaved] = useState(false);
  const submitting = useRef(false);
  const attempt = useRef<{ id: string; content: string } | null>(null);

  function showFieldErrors(form: HTMLFormElement, nextErrors: Errors) {
    setErrors(nextErrors);
    const first = Object.keys(nextErrors)[0];
    if (first) requestAnimationFrame(() => (form.elements.namedItem(first) as HTMLElement)?.focus());
  }

  async function saveEnquiry(form: HTMLFormElement) {
    const values = new FormData(form);
    const query = new URLSearchParams(window.location.search);
    const utm = tracking
      ? Object.fromEntries(utmFields.flatMap(key => {
        const value = query.get(key);
        return value && /^[a-z0-9_.~-]{1,80}$/i.test(value) ? [[key, value]] : [];
      }))
      : {};
    const content = {
      name: values.get("name"), phone: values.get("phone"), email: values.get("email"),
      interest: values.get("interest"), callback: values.get("callback"),
      consent: values.has("consent"), location: id === "hero-form" ? "Hero Form" : "Bottom Form", utm,
    };
    const serialized = JSON.stringify(content);
    if (attempt.current?.content !== serialized) attempt.current = { id: crypto.randomUUID(), content: serialized };
    const response = await fetch("/api/fertility-enquiries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
      body: JSON.stringify({ ...content, id: attempt.current.id }),
    });
    const result: { code?: string; fields?: Field[] } = await response.json();
    if (response.ok && result.code === "saved") {
      setSaved(true);
      form.reset();
      attempt.current = null;
    } else if (response.status === 400 && result.fields?.length) {
      const nextErrors: Errors = {};
      for (const field of result.fields) {
        if (Object.hasOwn(fieldMessages, field)) nextErrors[field] = fieldMessages[field];
      }
      showFieldErrors(form, nextErrors);
    } else if (response.status === 429) {
      setFailure("There are too many requests right now. Please try again later.");
    } else if (response.status === 409) {
      setFailure("Please wait a few minutes before trying this enquiry again.");
    } else {
      throw new Error("Save not confirmed");
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current || saved) return;
    const form = event.currentTarget;
    const nextErrors = validate(form);
    showFieldErrors(form, nextErrors);
    setFailure("");
    if (Object.keys(nextErrors).length) return;

    submitting.current = true;
    setPending(true);
    try {
      if (live) {
        await saveEnquiry(form);
      } else {
        const result = await submitDemoEnquiry();
        if (!result.accepted) throw new Error("Demo submission failed");
        window.location.replace(confirmationPath);
        return;
      }
    } catch {
      setFailure(live ? "We couldn’t confirm that your enquiry was saved. Please try again." : "The demo could not continue. Please try again.");
    }
    submitting.current = false;
    setPending(false);
  }

  function fieldProps(field: Field) {
    return {
      id: `${id}-${field}`,
      name: field,
      "aria-invalid": errors[field] ? true : undefined,
      "aria-describedby": errors[field] ? `${id}-${field}-error` : undefined,
    };
  }

  function error(field: Field) {
    return errors[field] && <span id={`${id}-${field}-error`} className="field-error">{errors[field]}</span>;
  }

  return (
    <form id={id} className="enquiry" method="post" noValidate onSubmit={handleSubmit} onInput={saved ? () => setSaved(false) : undefined} aria-busy={pending} aria-labelledby={`${id}-title`}>
      <Heading id={`${id}-title`}>{title}</Heading>
      <p className="form-intro">Share your contact details to enquire about an appointment.</p>
      <div className="form-fields">
        <div className="field">
          <label htmlFor={`${id}-name`}>Full name <span aria-hidden="true">*</span></label>
          <input {...fieldProps("name")} required autoComplete="name" placeholder="Enter your full name" maxLength={120} />
          {error("name")}
        </div>
        <div className="field">
          <label htmlFor={`${id}-phone`}>Phone number <span aria-hidden="true">*</span></label>
          <input {...fieldProps("phone")} required type="tel" autoComplete="tel" placeholder="+91 XXXXX XXXXX" maxLength={30} />
          {error("phone")}
        </div>
        <div className="field">
          <label htmlFor={`${id}-email`}>Email address <small>(optional)</small></label>
          <input {...fieldProps("email")} type="email" autoComplete="email" placeholder="Enter your email" maxLength={254} />
          {error("email")}
        </div>
        <div className="form-selects">
          <div className="field">
            <label htmlFor={`${id}-interest`}>Consultation interest <small>(optional)</small></label>
            <select id={`${id}-interest`} name="interest" defaultValue="">
              <option value="">Select an option</option>
              {interests.map((interest) => <option key={interest}>{interest}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor={`${id}-callback`}>Callback time <small>(optional)</small></label>
            <select id={`${id}-callback`} name="callback" defaultValue="">
              <option value="">Any time</option>
              {callbackTimes.map((time) => <option key={time}>{time}</option>)}
            </select>
          </div>
        </div>
      </div>
      <div className="consent-field">
        <div className="consent">
          <input {...fieldProps("consent")} type="checkbox" required aria-labelledby={`${id}-consent-label ${id}-privacy-label`} />
          <div><label id={`${id}-consent-label`} htmlFor={`${id}-consent`}>I agree to be contacted by The Birthwave regarding my enquiry and have read the</label>{" "}<a id={`${id}-privacy-label`} href={privacy} target="_blank" rel="noreferrer">Privacy Policy</a>.</div>
        </div>
        {error("consent")}
      </div>
      <button type="submit" className="button" disabled={!hydrated || pending || saved} aria-describedby={live && !saved ? undefined : `${id}-demo`}>
        {pending ? (live ? "Saving enquiry…" : "Opening demo confirmation…") : title} <Icon name="arrow" />
      </button>
      {live ? <p id={`${id}-demo`} className="form-note" role="status">{saved ? "Your enquiry has been saved." : null}</p>
        : <p id={`${id}-demo`} className="form-note">Demo only. Your details are never sent or stored.</p>}
      {failure && <p role="alert" className="field-error">{failure}</p>}
      <noscript><p className="form-note">{live ? "Enable JavaScript to submit this form." : "Enable JavaScript to try the demo form."}</p></noscript>
    </form>
  );
}
