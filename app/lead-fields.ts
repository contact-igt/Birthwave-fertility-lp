export const interests = ["Preconception care", "Fertility consultation", "Difficulty conceiving", "IUI or IVF", "Egg freezing or fertility preservation", "Not sure yet"];
export const callbackTimes = ["Morning", "Afternoon", "Evening"];
export const utmFields = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const;

export const fieldMessages = {
  name: "Enter your full name.",
  phone: "Enter a valid phone number with country code, such as +91.",
  email: "Enter a valid email address.",
  consent: "Check the box to continue.",
};

export type LeadField = keyof typeof fieldMessages;

export function normalizePhone(value: string) {
  const phone = value.trim().replace(/[ ().-]/g, "");
  if (!/^\+[1-9]\d{7,14}$/.test(phone) || (phone.startsWith("+91") && !/^\+91[1-9]\d{9}$/.test(phone))) return null;
  return phone;
}
