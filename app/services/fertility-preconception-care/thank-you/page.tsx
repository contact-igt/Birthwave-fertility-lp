import type { Metadata } from "next";
import Image from "next/image";
import { content } from "../../../content";
import { Icon } from "../../../icons";

export const metadata: Metadata = {
  title: "Thank you | The Birthwave",
  description: "Confirmation for The Birthwave’s fertility and preconception consultation.",
  robots: { index: false, follow: false },
};

export default function ThankYou() {
  const live = process.env.BIRTHWAVE_LEADS_ENABLED === "true";

  return (
    <main className="thank-you">
      <div className="thank-you-inner">
        <Image src="/images/logo.webp" alt="The Birthwave" width={152} height={74} />
        <span className="confirmation-icon" aria-hidden="true"><Icon name="check" size={27} /></span>
        <h1>{live ? "Thank You!" : "Thank you for trying the demo"}</h1>
        <p>{live
          ? "Your consultation enquiry has been received successfully. Our team will contact you regarding your appointment."
          : "Your details passed the form checks. No information was sent to The Birthwave, and no appointment was booked."}</p>
        <a className="button" href={content.seo.path}>Back to Fertility &amp; Preconception Care</a>
      </div>
    </main>
  );
}
