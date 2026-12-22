import { A } from "@/components/core/A";
import { Icon } from "@/components/core/Icon";
import {
  CardLink, CtaBand, Eyebrow, FaqBlock, FeatureCard, Globe, IntegrationLogos, Net, Orbs, Page, ProductsBlock, SecHead,
  SecurityBlocks, Stage, Stepper, TrustStrip, faqSchema, vars,
} from "@/components/core/Sections";
import { AiReport, CaseMap, CaseOverview, FundingScreen, GoalsScreen, InaScreen, SharingScreen } from "@/components/site/Mocks";
import { AI_LINE, AUDIENCES, CONNECTED, COPY, FAQS, FEATURES, HOME_PHOTO, IMPLEMENTATION, PORTAL_LIST, PORTAL_TEXT, SITE } from "@/lib/site/content";
import { Photo } from "@/components/site/Photo";
import { pageMeta } from "@/lib/site/meta";

export const metadata = pageMeta({
  path: "/",
  title: "Rehabilitation Case Management Software UK | NYMO",
  description: "Software for UK rehabilitation companies and case managers. Manage referrals, assessments, care plans, MDT updates, costs, invoices and reports in one place.",
});

const faqIdx = FAQS.map((_, i) => i);
const d1 = vars({ "--d": 1 });
const mt18 = { marginTop: 18 };

export default function Home() {
  return (
    <Page path="/" schema={[
      { "@type": "WebSite", "@id": SITE.origin + "/#site", url: SITE.origin, name: SITE.name, publisher: { "@id": SITE.origin + "/#org" }, inLanguage: "en-GB" },
      { "@type": "SoftwareApplication", name: SITE.name, applicationCategory: "BusinessApplication", operatingSystem: "Web", description: SITE.strap, publisher: { "@id": SITE.origin + "/#org" }, areaServed: "GB" },
      faqSchema(faqIdx),
    ]}>
      {/* 1. Hero: a case overview with the timeline, next review date, open actions and approved budget */}
      <section className="hero on-dark" aria-labelledby="h1">
        <Net density=".35" /><Orbs />
        <div className="wrap hero-grid">
          <div>
            <span className="eyebrow-pill rise">Rehabilitation case management software</span>
            <h1 id="h1" className="rise r2">Case management software for <em>injury rehabilitation</em></h1>
            <p className="lead rise r3">Keep every referral, assessment, rehabilitation goal, provider update, cost and report together, from first instruction to case closure.</p>
            <div className="btn-row rise r4"><a className="btn btn-primary" href="/book-a-demo/">Book a Demo<Icon name="arrow" /></a><A className="btn btn-ghost" href="/rehabilitation-case-management-software/">Explore the Platform</A></div>
            <p className="small rise r4">For rehabilitation companies and independent case managers in the UK.</p>
          </div>
          <div className="hero-visual rise r3">
            <Globe scale=".36" cx=".55" cy=".48" showLabels={false} />
            <Stage rx={2} ry={-5} max={2}><CaseOverview /></Stage>
          </div>
        </div>
      </section>

      {/* 2. Trust strip */}
      <TrustStrip />

      {/* 3. Connected platform: the client at the centre, everyone around them */}
      <section className="sec sec-pale" aria-labelledby="conn-h"><div className="wrap split">
        <div className="reveal"><CaseMap /></div>
        <div className="prose reveal" style={d1}><Eyebrow>Connected platform</Eyebrow><h2 id="conn-h">Many people, one clear picture of the case</h2>
          <p className="lead" style={mt18}>{CONNECTED[0]}</p>
          <p className="lead">{CONNECTED[1]}</p>
          <A className="link-arrow" href="/rehabilitation-case-management-software/">See the platform<Icon name="arrow" /></A></div>
      </div></section>

      {/* 4. Who we support */}
      <section className="sec" aria-labelledby="who-h"><div className="wrap">
        <SecHead eb="Who we support" h2="Built around how rehabilitation services work" id="who-h" />
        <div className="g4">{AUDIENCES.map((c, i) => <CardLink key={c.t} c={c} i={i} />)}</div>
      </div></section>

      {/* 5. Case workflow: seven steps on one line, vertical on mobile */}
      <Stepper start={0} withCta />

      {/* 6. Platform features */}
      <section className="sec sec-pale" aria-labelledby="feat-h"><div className="wrap">
        <SecHead eb="Platform features" h2={COPY.featuresH2} id="feat-h" />
        <div className="g3">{FEATURES.map((c, i) => <FeatureCard key={c.t} c={c} i={i} />)}</div>
      </div></section>

      {/* 7. Specialist capabilities: three alternating rows */}
      <section className="sec sec-dark on-dark" aria-labelledby="spec-h"><Orbs /><div className="wrap">
        <SecHead eb="Specialist capabilities" h2={<>Made for the demands of <em>funded rehabilitation</em></>} id="spec-h" lead="Every screen below uses made-up clients. Click inside to try it." />
        {/* Brief: the 21-day line comes from the 2015 Rehabilitation Code; check it is still current before launch */}
        <div className="split"><div className="prose reveal"><h3>Keep assessment deadlines in sight</h3><p className="lead">Under the Rehabilitation Code, an Immediate Needs Assessment report is usually expected within 21 days of referral. NYMO shows the due date from the start, so your team can plan visits, writing and checks around it.</p><A className="link-arrow" href="/rehabilitation-case-management-software/">See the platform<Icon name="arrow" /></A></div><div className="reveal" style={d1}><Stage><InaScreen /></Stage></div></div>
        <div className="split rev"><div className="prose reveal"><h3>Know what has been approved before you spend</h3><p className="lead">Link each recommendation to its funding decision. See what is agreed, what is waiting and how much of the budget remains.</p><A className="link-arrow" href="/case-budgets-invoicing/">Explore budgets, costs and invoicing<Icon name="arrow" /></A></div><div className="reveal" style={d1}><Stage ry={4}><FundingScreen /></Stage></div></div>
        <div className="split"><div className="prose reveal"><h3>Show progress towards the goals that matter to the client</h3><p className="lead">Set goals in the client&rsquo;s own words, agree how progress will be reviewed and bring updates from the whole team into one view.</p><A className="link-arrow" href="/care-plans-outcomes/">Explore care plans and outcomes<Icon name="arrow" /></A></div><div className="reveal" style={d1}><Stage><GoalsScreen /></Stage></div></div>
      </div></section>

      {/* 8. Insurer and solicitor portals: the case manager ticks what is released */}
      <section className="sec sec-pale" aria-labelledby="portal-h"><div className="wrap split">
        <div className="prose reveal"><Eyebrow>Insurer and solicitor portals</Eyebrow><h2 id="portal-h">Share the right information, and keep control of the rest</h2>
          <p className="lead" style={mt18}>{PORTAL_TEXT}</p>
          <ul className="ticks">{PORTAL_LIST.map((x) => <li key={x}>{x}</li>)}</ul>
          <A className="link-arrow" href="/insurer-solicitor-portals/">Explore insurer and solicitor portals<Icon name="arrow" /></A></div>
        <div className="reveal" style={d1}><SharingScreen /></div>
      </div></section>

      {/* 9. AI documentation */}
      <section className="sec" aria-labelledby="ai-h"><div className="wrap split ai-split">
        <div className="prose reveal"><Eyebrow>AI documentation</Eyebrow><h2 id="ai-h">Get from visit notes to a first draft sooner</h2>
          <p className="lead" style={mt18}>NYMO Smart AI helps turn your notes into structured drafts of progress reports and letters. You check the facts, edit the wording and approve the final version.</p>
          <p className="callout">{AI_LINE}</p>
          <A className="link-arrow" href="/ai-documentation-reporting/">How NYMO Smart AI works<Icon name="arrow" /></A></div>
        <div className="reveal" style={d1}><AiReport /></div>
      </div></section>

      {/* 10. Connected NYMO products */}
      <section className="sec sec-pale" aria-labelledby="prod-h"><div className="wrap">
        <SecHead eb="Connected NYMO products" h2={COPY.productsH2} id="prod-h" />
        <ProductsBlock />
      </div></section>

      {/* 11. Integrations */}
      <section className="sec" aria-labelledby="int-h"><div className="wrap">
        <SecHead eb="Integrations" h2={COPY.integrationsH2} id="int-h" center />
        <IntegrationLogos />
        <p className="reveal center-link"><A className="link-arrow" href="/security-integrations/">See integrations<Icon name="arrow" /></A></p>
      </div></section>

      {/* 12. Security and governance */}
      <section className="sec sec-pale" aria-labelledby="sec-h"><div className="wrap">
        <SecHead eb="Security and governance" h2={COPY.securityH2} id="sec-h" />
        <SecurityBlocks />
        <p className="reveal" style={{ marginTop: 28 }}><A className="link-arrow" href="/security-integrations/">Read about security<Icon name="arrow" /></A></p>
      </div></section>

      {/* 13. Implementation */}
      <section className="sec" aria-labelledby="impl-h"><div className="wrap">
        <div className="impl-head"><SecHead eb="Implementation" h2="Move your live cases over with care" id="impl-h" />
          <figure className="ph-band reveal"><Photo src={HOME_PHOTO} sizes="(max-width: 960px) 92vw, 560px" /></figure></div>
        <ol className="steps4">{IMPLEMENTATION.map((s, i) => <li key={s[0]} className="reveal" style={vars({ "--d": i })}><b>{s[0]}</b><p>{s[1]}</p></li>)}</ol>
        <div className="btn-row reveal" style={{ marginTop: 32 }}><a className="btn btn-primary" href="/book-a-demo/" data-intent="speak">Speak to Our Team<Icon name="arrow" /></a></div>
      </div></section>

      {/* 14. FAQs */}
      <FaqBlock idx={faqIdx} />
      {/* 15. Final call to action */}
      <CtaBand />
    </Page>
  );
}
