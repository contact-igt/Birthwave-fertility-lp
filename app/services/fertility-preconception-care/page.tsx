import type { ReactNode } from "react";
import Image from "next/image";
import { content as copy } from "../../content";
import { EnquiryForm } from "../../enquiry-form";
import { Header } from "../../header";
import { Icon } from "../../icons";
import { clinicMap, site, whatsapp } from "../../links";
import { ContactRail, Footer } from "../../reference";
import { Videos } from "../../videos";
import { ScrollReveal } from "./scroll-reveal";
import "./landing.css";

function AccentedTitle({ title, accent }: { title: string; accent: string }) {
  const start = title.indexOf(accent);
  if (start === -1) return title;
  const end = start + accent.length;
  return <>{title.slice(0, start)}<span className="title-accent">{accent}</span>{title.slice(end)}</>;
}

function Checks({ items }: { items: string[] }) {
  return <ul className="checks">{items.map((item) => <li key={item}><Icon name="check" size={17} /><span>{item}</span></li>)}</ul>;
}

function ConsultationLink({ children, href = "#booking-form" }: { children: ReactNode; href?: string }) {
  return <a className="button" href={href}>{children}<Icon name="arrow" /></a>;
}

function Photo({ name, alt, className = "", sizes, priority = false }: {
  name: string;
  alt: string;
  className?: string;
  sizes: string;
  priority?: boolean;
}) {
  return (
    <div className={`photo ${className}`}>
      <Image src={`/images/${name}.webp`} alt={alt} fill sizes={sizes} preload={priority} />
    </div>
  );
}

export default function Landing() {
  const { hero, questions, preconception, checkup, consultation, options, doctor, learn, faq, contact } = copy;
  const confirmationPath = `${copy.seo.path}/thank-you`;
  const live = process.env.BIRTHWAVE_LEADS_ENABLED === "true";
  const tracking = live && process.env.BIRTHWAVE_LEADS_UTM_ENABLED === "true";
  const [heroTitle, heroCity] = hero.title.split(" in ");
  const [location, appointmentNote] = hero.location.split(" · ");

  return (
    <div id="top" className="fertility-page">
      <a className="skip" href="#main-content">Skip to content</a>
      <Header />
      <main id="main-content">
        <section className="hero" aria-labelledby="hero-title">
          <Photo name="hero-silk" alt="" sizes="100vw" className="hero-silk" priority />
          <div className="wrap hero-grid">
            <div className="hero-copy">
              <p className="hero-location">
                <Icon name="pin" size={17} />
                <span><strong>{location}</strong>{` · ${appointmentNote}`}</span>
              </p>
              <h1 id="hero-title"><AccentedTitle title={heroTitle} accent="Care" />{" "}<span className="hero-city">in {heroCity}</span></h1>
              <p className="hero-subtitle">{hero.subtitle}</p>
              {hero.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              <div className="hero-actions">
                <ConsultationLink href="#hero-form">{hero.cta}</ConsultationLink>
                <a className="button button-outline" href="#options">{hero.secondary}<Icon name="arrow" size={17} /></a>
              </div>
            </div>
            <EnquiryForm id="hero-form" title={hero.cta} confirmationPath={confirmationPath} live={live} tracking={tracking} />
          </div>
        </section>

        <section className="section questions" id="questions" aria-labelledby="questions-title">
          <div className="wrap">
            <div className="questions-intro" data-scroll-reveal>
              <div>
                <h2 id="questions-title"><AccentedTitle title={questions.title} accent="Before Pregnancy?" /></h2>
                <p>{questions.intro}</p>
              </div>
              <aside className="stat-panel">
                <span aria-hidden="true">{questions.note.match(/\b1 in 6\b/)?.[0]}</span>
                <p>{questions.note}</p>
              </aside>
            </div>
            <div className="questions-grid" data-scroll-reveal>
              <Photo name="planning" alt="A couple discussing preconception care with a clinician" className="questions-photo" sizes="(max-width: 760px) 80vw, 31vw" />
              <div className="questions-copy">
                <p className="lead-label">{questions.lead}</p>
                <Checks items={questions.items} />
              </div>
            </div>
          </div>
        </section>

        <section className="section preparation" id="preconception" aria-labelledby="preconception-title">
          <div className="wrap">
            <div className="split-intro" data-scroll-reveal>
              <h2 id="preconception-title"><AccentedTitle title={preconception.title} accent="Getting Ready for Pregnancy" /></h2>
              <p>{preconception.intro}</p>
            </div>
            <div className="preparation-cards">
              {preconception.topics.map(({ title, body }, index) => {
                const illustration = index === 2 ? "movement" : index === 3 ? "mindful" : null;
                return (
                  <article key={title} className={`prep-topic prep-topic-${index + 1}`} data-scroll-reveal>
                    {illustration && <Photo name={illustration} alt="" sizes="(max-width: 760px) 92vw, 38vw" className="prep-photo" />}
                    <div className="prep-copy">
                      <span className="card-number" aria-hidden="true">0{index + 1}</span>
                      <h3>{title}</h3><p>{body}</p>
                    </div>
                  </article>
                );
              })}
            </div>
            <div className="section-action"><ConsultationLink>{preconception.cta}</ConsultationLink></div>
          </div>
        </section>

        <section className="section checkup" id="checkup" aria-labelledby="checkup-title">
          <div className="wrap">
            <div className="checkup-grid" data-scroll-reveal>
              <div>
                <h2 id="checkup-title"><AccentedTitle title={checkup.title} accent="Fertility Check-Up" /></h2>
                <p>{checkup.intro}</p>
                <ul className="timing">
                  {checkup.timing.map((item) => {
                    const [time, age] = item.split(", ");
                    const [number, unit] = time.split(" ");
                    return (
                      <li key={item}>
                        <strong>{number}</strong>
                        <span className="timing-unit">{` ${unit}`}</span>
                        <span className="timing-age"><span className="sr-only">, </span>{age}</span>
                      </li>
                    );
                  })}
                </ul>
                <ConsultationLink>{checkup.cta}</ConsultationLink>
              </div>
              <div className="checkup-details">
                <p className="lead-label">{checkup.lead}</p>
                <Checks items={checkup.items} />
                <p className="checkup-note">{checkup.note}</p>
              </div>
            </div>
          </div>
        </section>

        <section className="section consultation" id="consultation" aria-labelledby="consultation-title">
          <div className="wrap">
            <div className="split-intro" data-scroll-reveal>
              <h2 id="consultation-title"><AccentedTitle title={consultation.title} accent="at The Birthwave" /></h2>
              <p>{consultation.intro}</p>
            </div>
            <div className="journey">
              <h3 className="lined-heading">{consultation.journeyTitle}</h3>
              <ol className="steps">
                {consultation.steps.map((step) => {
                  const [heading, rest] = step.split(": ");
                  return <li key={step} data-scroll-reveal><p><strong>{heading + ":"}</strong>{` ${rest}`}</p></li>;
                })}
              </ol>
            </div>
            <div className="consultation-bottom" data-scroll-reveal>
              <aside className="bring">
                <h3>{consultation.bringTitle}</h3>
                <Checks items={consultation.items} />
                <p>{consultation.bringNote}</p>
              </aside>
              <aside className="consultation-note">
                <Icon name="message" size={27} />
                <p>{consultation.note}</p>
                <ConsultationLink>{consultation.cta}</ConsultationLink>
              </aside>
            </div>
          </div>
        </section>

        <section className="section options" id="options" aria-labelledby="options-title">
          <div className="wrap">
            <div className="split-intro" data-scroll-reveal>
              <h2 id="options-title"><AccentedTitle title={options.title} accent="Treatment Options" /></h2>
              <p>{options.intro}</p>
            </div>
            <div className="treatment-list">
              {options.treatments.map(({ title, body }, index) => (
                <article key={title} data-scroll-reveal>
                  <div className="treatment-top">
                    <span className="treatment-icon"><Icon name="check" size={18} /></span>
                    <span className="card-number" aria-hidden="true">0{index + 1} / 06</span>
                  </div>
                  <h3>{title}</h3><p>{body}</p>
                </article>
              ))}
            </div>
            <div className="options-action" data-scroll-reveal>
              <p>{options.note}</p>
              <ConsultationLink>{options.cta}</ConsultationLink>
            </div>
          </div>
        </section>

        <section className="section doctor" id="doctor" aria-labelledby="doctor-title">
          <div className="wrap">
            <div className="doctor-grid">
              <figure className="doctor-portrait" data-scroll-reveal>
                <Photo name="doctor-founder" alt="Portrait of Dr. Santoshi Nandigam" sizes="(max-width: 760px) 950px, 1260px" className="doctor-photo" />
                <figcaption>{doctor.credentials[0]}</figcaption>
              </figure>
              <div className="doctor-copy" data-scroll-reveal>
                <h2 id="doctor-title">{doctor.title}</h2>
                <h3><AccentedTitle title={doctor.name} accent="Nandigam" /></h3>
                <p className="credential">{doctor.credentials[1]}</p>
                {doctor.paragraphs.map((paragraph, index) => <p key={paragraph} className={index === 1 ? "doctor-note" : undefined}>{paragraph}</p>)}
                <div className="actions">
                  <ConsultationLink>{doctor.cta}</ConsultationLink>
                  <a className="button button-outline" href={`${site}/doctors/dr-santoshi-nandigam`}>{doctor.secondary}<Icon name="upRight" size={17} /></a>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="section learn" id="learn" aria-labelledby="learn-title">
          <div className="wrap" data-scroll-reveal>
            <h2 id="learn-title"><AccentedTitle title={learn.title} accent="Our Doctor" /></h2>
            <p>{learn.intro}</p>
            <Videos titles={learn.videos} />
            <p className="video-note">{learn.note}</p>
          </div>
        </section>

        <section className="section faq" id="faqs" aria-labelledby="faq-title">
          <div className="wrap faq-wrap">
            <div className="faq-intro" data-scroll-reveal>
              <h2 id="faq-title"><AccentedTitle title={faq.title} accent="FAQs" /></h2>
            </div>
            <div className="faq-list">
              {faq.items.map(({ title, body }) => (
                <details key={title} name="fertility-faq" data-scroll-reveal>
                  <summary><h3>{title}<span className="faq-icon"><Icon name="plus" /></span></h3></summary>
                  <p>{body}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="section contact" id="contact" aria-labelledby="contact-title">
          <div className="wrap">
            <div className="contact-grid" data-scroll-reveal>
              <div className="contact-copy">
                <h2 id="contact-title"><AccentedTitle title={contact.title} accent="With a Conversation" /></h2>
                <p>{contact.intro}</p>
                <div className="contact-details">
                  <address>
                    <h3>{contact.name}</h3>
                    <a className="contact-line contact-address" href={clinicMap} target="_blank" rel="noreferrer"><Icon name="pin" size={17} /><span>{contact.address}</span></a>
                    <div className="contact-line"><Icon name="phone" size={17} /><span><strong>Phone:</strong>{" "}<a href="tel:+917904251378">+91 79042 51378</a> | <a href="tel:+919840798472">+91 98407 98472</a></span></div>
                    <div className="contact-line"><Icon name="message" size={17} /><span><strong>WhatsApp:</strong>{" "}<a href={whatsapp}>+91 79042 51378</a></span></div>
                    <div className="contact-line"><Icon name="calendar" size={17} /><span>{contact.hours}</span></div>
                  </address>
                  <div className="actions">
                    <a className="button button-outline" href="tel:+917904251378"><Icon name="phone" size={16} />{contact.call}</a>
                    <a className="button button-outline" href={whatsapp} target="_blank" rel="noreferrer"><Icon name="message" size={16} />{contact.chat}</a>
                  </div>
                </div>
              </div>
              <EnquiryForm id="booking-form" title={contact.cta} confirmationPath={confirmationPath} live={live} tracking={tracking} />
            </div>
          </div>
        </section>
        <ScrollReveal />
      </main>
      <ContactRail />
      <Footer />
    </div>
  );
}
