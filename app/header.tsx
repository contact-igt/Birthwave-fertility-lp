"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { Icon } from "./icons";

const links = [
  ["Preconception", "#preconception"],
  ["Fertility Options", "#options"],
  ["Your Doctor", "#doctor"],
  ["FAQs", "#faqs"],
];

export function Header() {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);

  return (
    <header className="site-header" onKeyDown={(event) => {
      if (event.key === "Escape" && open) {
        setOpen(false);
        toggle.current?.focus();
      }
    }}>
      <div className="wrap header-inner">
        <a href="#top" className="brand" aria-label="The Birthwave, back to top" onClick={() => setOpen(false)}>
          <Image src="/images/logo-cream.webp" alt="The Birthwave" width={145} height={71} />
        </a>
        <button className="menu-toggle" type="button" ref={toggle} aria-label={open ? "Close navigation" : "Open navigation"} aria-expanded={open} aria-controls="landing-navigation" onClick={() => setOpen(!open)}>
          <Icon name={open ? "close" : "menu"} size={24} />
        </button>
        <nav id="landing-navigation" className={`header-nav${open ? " is-open" : ""}`} aria-label="Landing page">
          {links.map(([label, href]) => <a key={href} href={href} onClick={() => setOpen(false)}>{label}</a>)}
          <a className="button mobile-consult" href="#hero-form" onClick={() => setOpen(false)}>Book a Consultation <Icon name="arrow" /></a>
        </nav>
        <a className="button header-consult" href="#hero-form">Book a Consultation <Icon name="arrow" /></a>
      </div>
    </header>
  );
}
