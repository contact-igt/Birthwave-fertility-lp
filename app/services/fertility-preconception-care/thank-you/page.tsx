import type { Metadata } from "next";
import Image from "next/image";
import { content } from "../../../content";
import { Icon } from "../../../icons";

export const metadata: Metadata = {
  title: "Thank you | The Birthwave",
  description: "Confirmation for The Birthwave’s fertility consultation form demo.",
};

export default function ThankYou() {
  return (
    <main className="thank-you">
      <div className="thank-you-inner">
        <a href={content.seo.path} aria-label="Return to the fertility landing page">
          <Image src="/images/logo.webp" alt="The Birthwave" width={152} height={74} />
        </a>
        <span className="confirmation-icon"><Icon name="check" size={27} /></span>
        <h1>Thank you for trying the demo</h1>
        <p>Your details passed the form checks. No information was sent to The Birthwave, and no appointment was booked.</p>
        <a className="button" href={content.seo.path}>Return to Fertility &amp; Preconception <Icon name="arrow" /></a>
      </div>
    </main>
  );
}
