"use client";

import { type FormEvent, useRef, useState, useSyncExternalStore } from "react";
import { submitDemoEnquiry } from "./demo-submission";
import { Icon } from "./icons";
import { privacy } from "./links";

const interests = ["Preconception care", "Fertility consultation", "Difficulty conceiving", "IUI or IVF", "Egg freezing or fertility preservation", "Not sure yet"];
const callbackTimes = ["Morning", "Afternoon", "Evening"];
type Field = "name" | "phone" | "email" | "consent";
type Errors = Partial<Record<Field, string>>;

function validate(form: HTMLFormElement): Errors {
  const name = form.elements.namedItem("name") as HTMLInputElement;
  const phone = form.elements.namedItem("phone") as HTMLInputElement;
  const email = form.elements.namedItem("email") as HTMLInputElement;
  const consent = form.elements.namedItem("consent") as HTMLInputElement;
  const phoneValue = phone.value.trim();
  const international = phoneValue.replace(/[ ().-]/g, "");
  const errors: Errors = {};

  if (!name.value.trim()) errors.name = "Enter your full name.";
  if (!/^\+[1-9]\d{7,14}$/.test(international) || (international.startsWith("+91") && !/^\+91[1-9]\d{9}$/.test(international))) {
    errors.phone = "Enter a valid phone number with country code, such as +91.";
  }
  if (email.validity.typeMismatch) errors.email = "Enter a valid email address.";
  if (!consent.checked) errors.consent = "Check the box to continue.";
  return errors;
}

const subscribe = () => () => {};

export function EnquiryForm({ id, title, confirmationPath }: { id: string; title: string; confirmationPath: string }) {
  const Heading = id === "hero-form" ? "h2" : "h3";
  const hydrated = useSyncExternalStore(subscribe, () => true, () => false);
  const [errors, setErrors] = useState<Errors>({});
  const [pending, setPending] = useState(false);
  const [failure, setFailure] = useState("");
  const submitting = useRef(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current) return;
    const form = event.currentTarget;
    const nextErrors = validate(form);
    setErrors(nextErrors);
    setFailure("");
    const invalid = Object.keys(nextErrors)[0];
    if (invalid) {
      requestAnimationFrame(() => (form.elements.namedItem(invalid) as HTMLElement)?.focus());
      return;
    }

    submitting.current = true;
    setPending(true);
    try {
      const result = await submitDemoEnquiry();
      if (!result.accepted) throw new Error("Demo submission failed");
      window.location.replace(confirmationPath);
    } catch {
      setFailure("The demo could not continue. Please try again.");
      submitting.current = false;
      setPending(false);
    }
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
    <form id={id} className="enquiry" noValidate onSubmit={handleSubmit} aria-busy={pending} aria-labelledby={`${id}-title`}>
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
      <button type="submit" className="button" disabled={!hydrated || pending} aria-describedby={`${id}-demo`}>
        {pending ? "Opening demo confirmation…" : title} <Icon name="arrow" />
      </button>
      <p id={`${id}-demo`} className="form-note">Demo only. Your details are never sent or stored.</p>
      {failure && <p role="alert" className="field-error">{failure}</p>}
      <noscript><p className="form-note">Enable JavaScript to try the demo form.</p></noscript>
    </form>
  );
}
