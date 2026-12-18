import Image from "next/image";
import { Icon } from "./icons";
import { clinicMap, privacy, site, whatsapp } from "./links";

const yogaPhone = "tel:+919363031925";
const terms = `${site}/terms`;

export function ContactRail() {
  const actions = [
    { icon: "message", label: "Message on WhatsApp", href: whatsapp },
    { icon: "phone", label: "Call The BirthWave", href: yogaPhone },
    { icon: "instagram", label: "Follow The BirthWave on Instagram", href: "https://www.instagram.com/thebirthwave" },
    { icon: "calendar", label: "Book an appointment", href: `${site}/contact#contact-form` },
    { icon: "youtube", label: "Watch The BirthWave on YouTube", href: "https://www.youtube.com/@thebirthwaveclinic" },
  ] as const;
  return (
    <nav className="floating-toolbar" aria-label="Quick contact links">
      {actions.map(({ icon, label, href }) => (
        <a key={icon} className="floating-action" aria-label={label} title={label} href={href} target={icon === "phone" ? undefined : "_blank"} rel={icon === "phone" ? undefined : "noreferrer"}>
          <Icon name={icon} />
        </a>
      ))}
    </nav>
  );
}

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-container">
        <div className="footer-main">
          <div className="footer-brand">
            <a aria-label="The BirthWave — home" href={site}>
              <Image src="/images/logo-cream.webp" alt="The BirthWave" width={152} height={74} />
            </a>
            <p>Care that meets you where you are.</p>
          </div>
          <div>
            <h2>Care &amp; Services</h2>
            <nav aria-label="Care and services">
              <a href={`${site}/services/fertility-preconception`}>Fertility &amp; Preconception</a>
              <a href={`${site}/services/vaginismus`}>Vaginismus &amp; Intimate Wellness</a>
              <a href={`${site}/services/pregnancy-antenatal-care`}>Pregnancy &amp; Antenatal Care</a>
              <a href={`${site}/services/birth-preparation`}>Birth Preparation &amp; Childbirth Education</a>
              <a href={`${site}/services/natural-birth`}>Natural Birth</a>
              <a href={`${site}/services/caesarean-birth`}>Caesarean Birth</a>
              <a href={`${site}/services/vbac`}>VBAC — Vaginal Birth After Caesarean</a>
            </nav>
          </div>
          <div>
            <h2>Explore</h2>
            <nav aria-label="Footer navigation">
              <a href={`${site}/about`}>About Us</a>
              <a href={`${site}/blog`}>Blogs</a>
              <a href={`${site}/contact#contact-form`}>Contact Us</a>
            </nav>
          </div>
          <div className="footer-contact">
            <h2>Contact Info</h2>
            <ul>
              <li><Icon name="phone" size={16} /><a href={yogaPhone}>+91 93630 31925</a></li>
              <li><Icon name="phone" size={16} /><a href={whatsapp}>+91 79042 51378</a></li>
              <li><Icon name="mail" size={16} /><a href="mailto:thebirthwave@gmail.com">thebirthwave@gmail.com</a></li>
              <li><Icon name="pin" size={16} /><a href={clinicMap} target="_blank" rel="noreferrer">8/15, Mahalingapuram Main Road, Nungambakkam, Chennai – 600034.</a></li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <p>© 2026 The BirthWave. All rights reserved.</p>
          <div><a href={privacy}>Privacy Policy</a><a href={terms}>Terms &amp; Conditions</a></div>
        </div>
      </div>
    </footer>
  );
}
