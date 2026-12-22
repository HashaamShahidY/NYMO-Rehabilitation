import { Icon } from "@/components/core/Icon";
import { CtaBand, FaqBlock, Page, PageHero, SecHead, crumbSchema, faqSchema, vars } from "@/components/core/Sections";
import { pageMeta } from "@/lib/site/meta";

export const metadata = pageMeta({
  path: "/pricing/",
  title: "Pricing | Rehabilitation Case Management Software | NYMO",
  description: "Injury rehabilitation case management software for independent case managers and rehabilitation companies. Build your setup and request a quote.",
});

// Brief: two routes, independent case managers and companies. NYMO has not agreed prices, so both are priced by quote.
const PLANS: [name: string, text: string, list: string[]][] = [
  ["Independent case manager", "For sole traders and small teams who run their own cases.", ["Cases, review dates and reports in one place", "Time and expenses recorded against each case", "Invoices prepared from recorded time and costs", "Add more users later"]],
  ["Rehabilitation company", "For companies with a team of case managers, associates and support workers.", ["Referral allocation and caseload dashboard", "Goals, funding decisions and budgets for every case", "Insurer and solicitor portals", "Limited access for associates and outside therapists"]],
];
const WORK: string[] = ["Complex injury", "Brain injury", "Spinal injury", "Other injury rehabilitation"];
const MODS: [string, string][] = [["NYMO Smart AI", "Notes, reports and letters drafted for approval"], ["NYMO Workforce", "Staff files, training, competencies, rotas and timesheets"], ["NYMO Compliance", "Audits, policies, incidents and action plans"], ["NYMO Pay", "Online payments for the services you invoice"], ["Moving open cases", "Help importing your open cases, and training for each team"]];
const FAQ_IDX = [9, 1, 6, 2];

export default function Pricing() {
  return (
    <Page path="/pricing/" schema={[crumbSchema("/pricing/", "Pricing"), faqSchema(FAQ_IDX)]}>
      <PageHero h1="Pricing for case managers and rehabilitation companies" lead="Injury rehabilitation case management, priced around your team size and the features you need. Build your setup below and we will explain the options in your quote.">
        <div className="btn-row rise r3"><a className="btn btn-primary" href="/book-a-demo/" data-intent="quote">Request a Quote<Icon name="arrow" /></a><a className="btn btn-ghost" href="/book-a-demo/">Book a Demo</a></div>
      </PageHero>

      <section className="sec" aria-labelledby="plans-h"><div className="wrap">
        <SecHead eb="Plans" h2="Start on your own or with a whole team" id="plans-h" lead="Both plans include UK data hosting, access by case, a clear audit trail and UK-based support." />
        <div className="g2 plan-cards">
          {PLANS.map((x, i) => (
            <article key={x[0]} className="card reveal" style={vars({ "--d": i })}>
              <h3>{x[0]}</h3><p className="plan-price">Priced by quote</p><p>{x[1]}</p>
              <ul>{x[2].map((l) => <li key={l}><Icon name="check" />{l}</li>)}</ul>
              <a className="btn btn-outline" style={{ marginTop: "auto" }} href={`/book-a-demo/?package=${encodeURIComponent(x[0])}`} data-intent="quote">Request a quote<span className="sr"> for {x[0]}</span></a>
            </article>
          ))}
        </div>
      </div></section>

      <section className="sec sec-pale" aria-labelledby="qb-h"><div className="wrap">
        <SecHead eb="Quote builder" h2="Build your setup" id="qb-h" lead="Choose what you need. We will confirm the price in your quote." />
        <form className="qb" data-quote="">
          <div className="qb-card">
            <fieldset><legend className="qb-step"><i>1</i>Which describes you?</legend>
              <div className="svc-grid two">
                {PLANS.map((s, i) => (
                  <label key={s[0]} className="svc" data-svc-card=""><input type="radio" name="svc" value={s[0]} defaultChecked={i === 0} /><b>{s[0]}</b><small>{i === 0 ? "Working alone or in a small team" : "A team with a shared caseload"}</small></label>
                ))}
              </div></fieldset>
            <fieldset><legend className="qb-step"><i>2</i>How many case managers will use it?</legend>
              <div className="range"><label className="sr" htmlFor="qsize">Number of case managers</label><input id="qsize" type="range" min={1} max={50} step={1} defaultValue={1} data-q-size="" /><output htmlFor="qsize" data-q-size-out="">1 case manager</output></div></fieldset>
            <fieldset><legend className="qb-step"><i>3</i>Which injuries do you work with?</legend>
              <div className="mods two">
                {WORK.map((w, i) => <label key={w} className="mod"><input type="checkbox" name="work" value={w} defaultChecked={i < 1} /><span><b>{w}</b></span></label>)}
              </div></fieldset>
            <fieldset style={{ marginBottom: 0 }}><legend className="qb-step"><i>4</i>Add what you need</legend>
              <div className="mods">
                {MODS.map((m) => <label key={m[0]} className="mod"><input type="checkbox" name="mod" value={m[0]} /><span><b>{m[0]}</b><small>{m[1]}</small></span></label>)}
              </div></fieldset>
          </div>
          <aside className="qb-sum on-dark" aria-labelledby="sum-h"><p className="eyebrow">Your setup</p><h2 id="sum-h">Quote summary</h2><div data-q-summary="" aria-live="polite"></div>
            <a className="btn btn-primary" href="/book-a-demo/" data-intent="quote" data-q-link="">Request a quote for this setup<Icon name="arrow" /></a>
            <p className="fine">Your price is confirmed in your quote.</p></aside>
        </form>
      </div></section>

      <FaqBlock idx={FAQ_IDX} h2="Pricing questions" />
      <CtaBand />
    </Page>
  );
}
