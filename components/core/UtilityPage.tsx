import type { ReactNode } from "react";
import { CompactHero, Page, crumbSchema } from "./Sections";
import { SITE } from "@/lib/site/content";

/** Legal and utility pages: short dark hero, then plain text. */
export function UtilityPage({ path, h1, intro, noindex = false, children }: { path: string; h1: string; intro: string; noindex?: boolean; children: ReactNode }) {
  return (
    <Page path={path} schema={noindex ? [] : [crumbSchema(path, h1)]}>
      <CompactHero h1={h1} lead={intro} />
      <section className="sec"><div className="wrap legal-body">{children}</div></section>
    </Page>
  );
}

/** Placeholder for copy NYMO still has to supply. */
export const Tbc = ({ what }: { what: string }) => <p className="todo">{what} to be supplied by {SITE.company} before launch.</p>;
