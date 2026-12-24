import { notFound } from "next/navigation";
import { Icon } from "@/components/core/Icon";
import {
  CtaBand, Eyebrow, FaqBlock, FeatureGrid, IntegrationLogos, Page, PageHero, ProductsBlock, Related, SecHead, SecurityBlocks,
  Stage, Stepper, TrustStrip, crumbSchema, faqSchema, vars,
} from "@/components/core/Sections";
import { CaseTimeline } from "@/components/core/CaseTimeline";
import { MOCKS } from "@/components/site/Mocks";
import { COPY, INNER, PAGE_PHOTOS } from "@/lib/site/content";
import { HeroPhoto } from "@/components/site/Photo";
import { pageMeta } from "@/lib/site/meta";

// The 11 product pages share one template (brief: short hero, problem, workflow with screens,
// feature cards, related pages, FAQs, final call to action). Data: lib/site/content.ts.
const bySlug = (slug: string) => INNER.find((p) => p.slug === `/${slug}/`);
const UNSTAGED = new Set(["ai"]); // side-by-side screens sit flat

export const dynamicParams = false;
export function generateStaticParams() {
  return INNER.map((p) => ({ slug: p.slug.replace(/\//g, "") }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const p = bySlug((await params).slug);
  return p ? pageMeta({ path: p.slug, title: p.title, description: p.meta }) : {};
}

export default async function InnerPage({ params }: Props) {
  const p = bySlug((await params).slug);
  if (!p) notFound();
  const s = p.section;
  const Mock = MOCKS[p.mock];
  const mock = Mock ? <Mock /> : null;

  return (
    <Page path={p.slug} schema={[crumbSchema(p.slug, p.h1), faqSchema(p.faqs)]}>
      <PageHero h1={p.h1} group={p.group} lead={p.lead} media={PAGE_PHOTOS[p.slug] ? <HeroPhoto src={PAGE_PHOTOS[p.slug]} /> : null} />
      {p.mock === "security" ? (
        <>
          <section className="sec" aria-labelledby="s-h"><div className="wrap">
            <SecHead eb="Security and governance" h2={s.h2} id="s-h" lead={s.p[0]} />
            <SecurityBlocks />
          </div></section>
          <TrustStrip />
          <section className="sec sec-pale" aria-labelledby="int-h"><div className="wrap">
            <SecHead eb="Integrations" h2={COPY.integrationsH2} id="int-h" />
            <IntegrationLogos />
          </div></section>
          <section className="sec" aria-labelledby="prod-h"><div className="wrap">
            <SecHead eb="Connected NYMO products" h2={COPY.productsH2} id="prod-h" />
            <ProductsBlock />
          </div></section>
        </>
      ) : (
        <section className="sec" aria-labelledby="s-h"><div className={`wrap split${p.mock === "ai" ? " ai-split" : ""}`}>
          <div className="prose reveal"><Eyebrow>{p.eyebrow || p.group || "Overview"}</Eyebrow><h2 id="s-h">{s.h2}</h2>
            {s.p.map((x, i) => <p key={i} className="lead" style={i === 0 ? { marginTop: 18 } : undefined}>{x}</p>)}
            {s.ticks ? <ul className="ticks">{s.ticks.map((x) => <li key={x}>{x}</li>)}</ul> : null}
            {s.callout ? <p className="callout">{s.callout}</p> : null}
            <div className="stage-note"><p className="ph-label">Where this fits in a case</p><CaseTimeline dates={["", "", "", "", ""]} at={p.tl[0]} compact /><p>{p.tl[1]}</p></div>
            <div className="btn-row"><a className="btn btn-primary" href="/book-a-demo/">Book a Demo<Icon name="arrow" /></a></div></div>
          <div className="reveal" style={vars({ "--d": 1 })}>{UNSTAGED.has(p.mock) ? mock : <Stage>{mock}</Stage>}</div>
        </div></section>
      )}
      <Stepper start={p.step} withCta={false} pale={!p.features.length} />
      {p.features.length ? (
        <section className="sec sec-pale" aria-labelledby="f-h"><div className="wrap">
          <SecHead eb="Features" h2={COPY.featuresH2} id="f-h" />
          <FeatureGrid idx={p.features} self={p.slug} />
        </div></section>
      ) : null}
      <Related slugs={p.related} />
      <FaqBlock idx={p.faqs} h2="Common questions" />
      <CtaBand />
    </Page>
  );
}
