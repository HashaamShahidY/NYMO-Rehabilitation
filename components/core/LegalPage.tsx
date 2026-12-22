import type { ReactNode } from "react";
import { SITE } from "@/lib/site/content";
import { UtilityPage } from "./UtilityPage";

export type LegalSection = { id: string; h: string; body: ReactNode };

/** Policies and terms: date, contents list, numbered sections, then who to contact. */
export function LegalPage({ path, h1, intro, updated, sections }: { path: string; h1: string; intro: string; updated: string; sections: LegalSection[] }) {
  return (
    <UtilityPage path={path} h1={h1} intro={intro}>
      <p className="legal-date">Last updated: {updated}</p>
      <nav className="legal-toc" aria-labelledby="toc">
        <h2 id="toc">On this page</h2>
        <ol>{sections.map((s) => <li key={s.id}><a href={`#${s.id}`}>{s.h}</a></li>)}</ol>
      </nav>
      {sections.map((s, i) => (
        <section key={s.id} aria-labelledby={s.id}>
          <h2 id={s.id}>{i + 1}. {s.h}</h2>
          {s.body}
        </section>
      ))}
    </UtilityPage>
  );
}

/** The company's contact details, the same on every policy */
export const ContactDetails = () => (
  <address className="legal-contact">
    <b>{SITE.company}</b><br />
    {SITE.address}<br />
    Telephone: <a href={`tel:${SITE.tel}`} data-loc="legal">{SITE.phone}</a>
    {SITE.email ? <><br />Email: <a href={`mailto:${SITE.email}`}>{SITE.email}</a></> : null}
  </address>
);
