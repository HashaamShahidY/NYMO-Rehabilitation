// Shared page sections for NYMO sites: section heads, cards, trust strip, 3D stage,
// globe, workflow stepper, FAQ, CTA band, page hero and JSON-LD.
import type { CSSProperties, ReactNode } from "react";
import { A } from "./A";
import { Icon } from "./Icon";
import { Footer, Header } from "./Chrome";
import { Photo } from "@/components/site/Photo";
import { COPY, FAQS, FEATURES, INTEGRATIONS, NAV, NAV_EXTRA, PRODUCTS, PRODUCTS_NOTE, SECURITY, SITE, TRUST, WORKFLOW, type Card } from "@/lib/site/content";

/** Inline CSS custom properties, e.g. vars({ "--d": 2 }) */
export const vars = (o: Record<string, string | number>, extra: CSSProperties = {}) => ({ ...o, ...extra }) as CSSProperties;
const strip = (s: string) => s.replace(/<[^>]+>/g, "");
const pad = (n: number) => String(n).padStart(2, "0");

/* ---------------- page shell ---------------- */
type Schema = Record<string, unknown>;
export function JsonLd({ schema = [] }: { schema?: Schema[] }) {
  const org = { "@type": "Organization", "@id": SITE.origin + "/#org", name: SITE.company, brand: SITE.name, url: SITE.origin, telephone: "+44 330 088 7169", logo: SITE.origin + "/logo.svg" };
  const ld = { "@context": "https://schema.org", "@graph": [org, ...schema] };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />;
}

export function Page({ path, demoPage = false, schema, children }: { path: string; demoPage?: boolean; schema?: Schema[]; children: ReactNode }) {
  return (
    <>
      <JsonLd schema={schema} />
      <Header path={path} demoPage={demoPage} />
      <main id="main" tabIndex={-1}>{children}</main>
      <Footer />
    </>
  );
}

/* ---------------- small parts ---------------- */
export const Eyebrow = ({ children }: { children: ReactNode }) => <p className="eyebrow">{children}</p>;

export function SecHead({ eb, h2, id, lead, center = false }: { eb?: string; h2: ReactNode; id?: string; lead?: ReactNode; center?: boolean }) {
  const title = <h2>{id ? <span id={id}>{h2}</span> : h2}</h2>;
  if (center) return <div className="sec-head center reveal">{eb ? <Eyebrow>{eb}</Eyebrow> : null}{title}{lead ? <p className="lead">{lead}</p> : null}</div>;
  return <div className="sec-head reveal"><div>{eb ? <Eyebrow>{eb}</Eyebrow> : null}{title}</div>{lead ? <p className="lead">{lead}</p> : null}</div>;
}

export function CardLink({ c, i }: { c: Card; i: number }) {
  return (
    <article className={`card card-link reveal${c.img ? " has-photo" : ""}`} style={vars({ "--d": i })}>
      {c.img ? <Photo src={c.img} className="card-photo" sizes="(max-width: 560px) 92vw, (max-width: 1180px) 46vw, 290px" /> : null}
      {c.icon ? <span className="ic"><Icon name={c.icon} /></span> : null}
      <h3><A href={c.l[1]}>{c.t}</A></h3><p>{c.p}</p>
      <span className="link-arrow" aria-hidden="true">{c.l[0]}<Icon name="arrow" /></span>
    </article>
  );
}

/** self: the page the card is on. A card about this page gets no link back to itself. */
export function FeatureCard({ c, i, self }: { c: Card; i: number; self?: string }) {
  return (
    <article className="card reveal" style={vars({ "--d": i })}>
      <span className="num" aria-hidden="true">{pad(i + 1)}</span>
      {c.icon ? <span className="ic"><Icon name={c.icon} /></span> : null}
      <h3>{c.t}</h3><p>{c.p}</p>
      {c.l[1] === self ? null : <A className="link-arrow" href={c.l[1]}>{c.l[0]}<span className="sr"> ({c.t})</span><Icon name="arrow" /></A>}
    </article>
  );
}

// Brief: the marks alone (no icons), each linking to the Security page
export const TrustGrid = () => (
  <div className="trust marks">
    {TRUST.map((t, i) => <A key={t} className="reveal" style={vars({ "--d": i })} href="/security-integrations/"><span>{t}</span></A>)}
  </div>
);
export const TrustStrip = () => <section className="sec-tight" aria-label="Assurance"><div className="wrap"><TrustGrid /></div></section>;

/** 3D stage: the screen floats in perspective, follows the pointer and casts a soft floor shadow. */
export function Stage({ children, ry = -4, rx = 2, max = 2 }: { children: ReactNode; ry?: number; rx?: number; max?: number }) {
  return (
    <div className="stage3d" data-tilt={max} data-rx={rx} data-ry={ry}>
      <div className="tilt" style={vars({ "--rx": `${rx}deg`, "--ry": `${ry}deg` })}>{children}</div>
      <div className="stage-floor" aria-hidden="true"></div>
    </div>
  );
}

type GlobeProps = { labels?: string; scale?: string; cx?: string; cy?: string; showLabels?: boolean; points?: number; style?: CSSProperties };
// Brief: calm motion. The globe turns slowly and only sends signals when the visitor interacts.
export const GLOBE_LABELS = COPY.globeLabels;
export function Globe({ labels = GLOBE_LABELS, scale, cx, cy, showLabels, points, style }: GlobeProps) {
  return (
    <canvas className="globe" data-globe="" data-calm="" data-labels={labels} data-scale={scale} data-cx={cx} data-cy={cy}
      data-show-labels={showLabels === false ? "false" : undefined} data-points={points} style={style} aria-hidden="true" />
  );
}
export const Net = ({ density }: { density?: string }) => <canvas className="net" data-network="" data-density={density} aria-hidden="true" />;
export const Orbs = () => (
  <>
    <div className="orb a" data-parallax=".12" style={{ left: -160, top: "30%" }} aria-hidden="true"></div>
    <div className="orb b" data-parallax=".22" style={{ right: "8%", top: -60 }} aria-hidden="true"></div>
  </>
);

/* ---------------- workflow stepper: one straight timeline (case timeline style) ---------------- */
const z2: CSSProperties = { position: "relative", zIndex: 2 };

export function Stepper({ start = 0, withCta = true, pale = false }: { start?: number; withCta?: boolean; pale?: boolean }) {
  const w = WORKFLOW[start];
  return (
    <section className={`sec${pale ? " sec-pale" : ""}`} aria-labelledby="wf-h"><div className="wrap">
      <div className="panel on-dark reveal" data-stepper="">
        <Globe scale=".42" cx=".86" cy=".1" showLabels={false} points={180} style={{ inset: 0, width: "100%", height: "100%", opacity: 0.55 }} />
        <div className="sec-head" style={{ marginBottom: 0, ...z2 }}>
          <div><Eyebrow>{COPY.workflowEb}</Eyebrow><h2 id="wf-h">{COPY.workflowH2}</h2></div>
          <p className="lead">{COPY.workflowLead}</p>
        </div>
        <div className="stepper line" style={vars({ "--n": WORKFLOW.length }, z2)}>
          <span className="prog" aria-hidden="true"></span>
          <ol role="tablist" aria-label="Workflow steps">
            {WORKFLOW.map((s, i) => (
              <li key={s[0]} role="presentation">
                <button type="button" role="tab" id={`wf-${i}`} aria-controls="wf-panel" aria-selected={i === start} tabIndex={i === start ? 0 : -1}
                  data-title={s[0]} data-text={s[1]} data-who={s[2]}><span className="dot">{pad(i + 1)}</span>{s[0]}</button>
              </li>
            ))}
          </ol>
        </div>
        <div className="step-detail" id="wf-panel" role="tabpanel" aria-labelledby={`wf-${start}`} aria-live="polite" style={z2}>
          <span className="n">{pad(start + 1)}</span><div><b>{w[0]}</b><p>{w[1]}</p></div><span className="pill who">{w[2]}</span>
        </div>
        {/* Every step's wording is in the page itself, for search and AI crawlers and for visitors without JavaScript */}
        <ol className="wf-all" hidden>{WORKFLOW.map((s) => <li key={s[0]}><b>{s[0]}:</b> {s[1]}</li>)}</ol>
        {withCta ? <div className="btn-row" style={{ marginTop: 32, ...z2 }}><a className="btn btn-white" href="/book-a-demo/">Book a Demo<Icon name="arrow" /></a></div> : null}
      </div>
    </div></section>
  );
}

/* ---------------- FAQ ---------------- */
export function FaqBlock({ idx, h2 = COPY.faqH2, first = true }: { idx: number[]; h2?: string; first?: boolean }) {
  return (
    <section className="sec" aria-labelledby="faq-h"><div className="wrap">
      <SecHead eb="FAQs" h2={h2} id="faq-h" center />
      <div className="faq reveal">
        {idx.map((n, i) => {
          const open = first && i === 0;
          // Answers are trusted site copy; links inside closed answers are taken out of the tab order.
          const html = open ? FAQS[n][1] : FAQS[n][1].replace(/<a /g, '<a tabindex="-1" ');
          return (
            <div key={n} className={`faq-item${open ? " open" : ""}`}>
              <h3><button type="button" aria-expanded={open} aria-controls={`faq-${n}`} id={`faq-b-${n}`}>{FAQS[n][0]}<span className="pm" aria-hidden="true"><Icon name="plus" /></span></button></h3>
              <div className="ans" id={`faq-${n}`} role="region" aria-labelledby={`faq-b-${n}`} aria-hidden={!open}><div><p dangerouslySetInnerHTML={{ __html: html }} /></div></div>
            </div>
          );
        })}
      </div>
    </div></section>
  );
}
export const faqSchema = (idx: number[]) => ({ "@type": "FAQPage", mainEntity: idx.map((n) => ({ "@type": "Question", name: FAQS[n][0], acceptedAnswer: { "@type": "Answer", text: strip(FAQS[n][1]) } })) });
export const crumbSchema = (path: string, name: string) => ({ "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Home", item: SITE.origin + "/" }, { "@type": "ListItem", position: 2, name, item: SITE.origin + path }] });

/* ---------------- CTA band ---------------- */
export function CtaBand({ h2 = COPY.ctaH2, p = COPY.ctaP }: { h2?: ReactNode; p?: string }) {
  return (
    <section className="cta-band on-dark" aria-labelledby="cta-h">
      <Net density=".4" />
      <div className="wrap"><div className="reveal"><h2 id="cta-h">{h2}</h2><p className="lead">{p}</p></div>
        <div className="btn-row reveal" style={vars({ "--d": 1 })}>
          <a className="btn btn-primary" href="/book-a-demo/">Book a Demo<Icon name="arrow" /></a>
          <a className="btn btn-ghost" href="/book-a-demo/" data-intent="quote">Request a Quote</a>
          <p className="call">or call <a href={`tel:${SITE.tel}`} data-loc="cta">{SITE.phone}</a></p>
        </div></div>
    </section>
  );
}

export const SecurityBlocks = () => (
  <div className="g4">
    {SECURITY.map((s, i) => <article key={s.t} className="card sec-block reveal" style={vars({ "--d": i })}><h3>{s.t}</h3><p>{s.p}</p></article>)}
  </div>
);

export const ProductsBlock = () => (
  <>
    <div className="prod-grid">
      {PRODUCTS.map((p, i) => <div key={p[0]} className={`tile reveal${p[3] ? " main" : ""}`} style={vars({ "--d": i })}><span className="badge" aria-hidden="true">{p[2]}</span><b>{p[0]}</b><p>{p[1]}</p></div>)}
    </div>
    {PRODUCTS_NOTE ? <p className="prod-note reveal">{PRODUCTS_NOTE}</p> : null}
  </>
);

export const IntegrationLogos = () => (
  <div className="logos reveal">
    <span id="works-with">Works with</span>
    <ul aria-labelledby="works-with">
      {INTEGRATIONS.map(([name, logo]) => (
        // The name is written beside the logo, so the image itself needs no description
        <li key={logo}><img src={`${process.env.NEXT_PUBLIC_ASSET_BASE ?? ""}/integrations/${logo}.svg`} alt="" width={30} height={30} loading="lazy" decoding="async" />{name}</li>
      ))}
    </ul>
  </div>
);

export const FeatureGrid = ({ idx, self }: { idx: number[]; self?: string }) => (
  <div className="g3">{idx.map((n, k) => <FeatureCard key={n} c={FEATURES[n]} i={k} self={self} />)}</div>
);

/* ---------------- inner-page hero + related ---------------- */
/** media: optional framed photo that sits in front of the globe (it shows on phones too) */
export function PageHero({ h1, group, lead, labels, children, media }: { h1: string; group?: string | null; lead: string; labels?: string; children?: ReactNode; media?: ReactNode }) {
  return (
    <section className="phero on-dark" aria-labelledby="h1">
      <Net density=".45" /><Orbs />
      <div className="wrap">
        <div className="phero-copy">
          <nav aria-label="Breadcrumb"><ol className="crumbs"><li><A href="/">Home</A></li>{group ? <li>{group}</li> : null}<li aria-current="page">{h1}</li></ol></nav>
          <h1 id="h1" className="rise">{h1}</h1><p className="lead rise r2">{lead}</p>
          {children ?? (
            <div className="btn-row rise r3"><a className="btn btn-primary" href="/book-a-demo/">Book a Demo<Icon name="arrow" /></a><a className="btn btn-ghost" href="/book-a-demo/" data-intent="speak">Speak to Our Team</a></div>
          )}
        </div>
        <div className={`globe-box rise r3${media ? " has-photo" : ""}`}><Globe labels={labels} scale=".38" showLabels={media ? false : undefined} />{media}</div>
      </div>
    </section>
  );
}

const NAV_DESC: Record<string, [string, string, string]> = Object.fromEntries(NAV.flatMap((g) => g.items.map((i) => [i[1], i])));
NAV_EXTRA.forEach((i) => { NAV_DESC[i[1]] = i; });

export function Related({ slugs }: { slugs: string[] }) {
  return (
    <section className="sec sec-pale" aria-labelledby="rel-h"><div className="wrap">
      <SecHead eb="Related" h2="Explore more of the platform" id="rel-h" />
      <div className="g3">
        {slugs.map((s, i) => {
          const n = NAV_DESC[s];
          return <article key={s} className="card card-link reveal" style={vars({ "--d": i })}><h3><A href={n[1]}>{n[0]}</A></h3><p>{n[2]}.</p><span className="link-arrow" aria-hidden="true">Read more<Icon name="arrow" /></span></article>;
        })}
      </div>
    </div></section>
  );
}

/** Short dark hero for legal, utility and 404 pages */
export function CompactHero({ h1, lead, crumbs = true, net = false, children }: { h1: string; lead: string; crumbs?: boolean; net?: boolean; children?: ReactNode }) {
  return (
    <section className="phero compact on-dark">
      {net ? <Net /> : null}
      <div className="wrap">
        {crumbs ? <nav aria-label="Breadcrumb"><ol className="crumbs"><li><A href="/">Home</A></li><li aria-current="page">{h1}</li></ol></nav> : null}
        <h1 id="h1">{h1}</h1><p className="lead">{lead}</p>{children}
      </div>
    </section>
  );
}
