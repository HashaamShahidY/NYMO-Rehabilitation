// NYMO Rehabilitation: interactive product screens.
// Behaviour lives in lib/site/behaviour.js (each block is found by its data-attribute).
// Brief rules for screens: made-up clients only (initial and surname, no dates of birth or claim
// numbers), "client" for the injured person, and never insurers or solicitors with open access
// to clinical notes: the case manager ticks what is released. Overdue work is shown in words
// with an icon, never by colour alone.
import type { ReactNode } from "react";
import { Icon } from "@/components/core/Icon";
import type { IconName } from "@/components/core/icons";
import { CaseTimeline, StatusPill, dueStatus, fmt } from "@/components/core/CaseTimeline";
import type { MockName } from "@/lib/site/content";

const Bar = ({ app, meta }: { app: string; meta: string }) => (
  <div className="scr-bar"><span className="app"><i aria-hidden="true">N</i>{app}</span><span className="meta">{meta}</span></div>
);
/** A button that records a made-up action and reports it in a status line (behaviour: data-ping). */
function Ping({ id, msg, done, label, icon = "check", ghost = false, aria }: { id: string; msg: string; done: string; label: string; icon?: IconName; ghost?: boolean; aria?: string }) {
  return <button type="button" className={`mini-btn${ghost ? " ghost" : ""}`} data-ping={msg} data-ping-target={id} data-ping-done={done} aria-label={aria}><Icon name={icon} /><span>{label}</span></button>;
}
const PingState = ({ id }: { id: string }) => <p className="ph-status" id={id} hidden role="status"><Icon name="check" /><span></span></p>;
const Note = ({ children = "Made-up client for illustration." }: { children?: ReactNode }) => <p className="scr-note">{children}</p>;

/** Tab row for a [data-tabs] screen; panels carry data-tabpanel in the same order. */
const Tabs = ({ id, label, items }: { id: string; label: string; items: string[] }) => (
  <div className="seg" role="tablist" aria-label={label}>
    {items.map((t, i) => <button key={t} type="button" role="tab" id={`${id}-t${i}`} aria-controls={`${id}-p${i}`} aria-selected={i === 0} tabIndex={i === 0 ? 0 : -1} data-tab="">{t}</button>)}
  </div>
);
const Panel = ({ id, i, children }: { id: string; i: number; children: ReactNode }) => (
  <div role="tabpanel" id={`${id}-p${i}`} aria-labelledby={`${id}-t${i}`} hidden={i !== 0} data-tabpanel="">{children}</div>
);

const COMPANY = "Alder Rehabilitation";
const CM = "R. Okonjo";
const gbp = (n: number) => "\u00a3" + n.toLocaleString("en-GB");

/* ---------------- made-up cases ---------------- */
type Case = {
  ref: string; who: string; type: string; by: string; dates: string[]; at: number;
  due: string; dueLabel: string; late?: boolean; actions: [what: string, who: string][]; approved: number; spent: number; planned: number;
};
const CASES: Case[] = [
  { ref: "RH-2041", who: "J. Whitlock", type: "Spinal injury", by: "insurer and solicitor, jointly", dates: ["14 Sep", "2 Oct", "19 Oct", "Next 11 Jan", ""], at: 3,
    due: "2027-01-11", dueLabel: "Next review", actions: [["Confirm wheelchair service visit", "Mobility supplier"], ["Send physiotherapy update", "M. Reid"]], approved: 24600, spent: 13850, planned: 5200 },
  { ref: "RH-2058", who: "A. Farouk", type: "Brain injury", by: "a solicitor", dates: ["3 Dec", "Due 24 Dec", "", "", ""], at: 1,
    due: "2026-12-24", dueLabel: "Assessment report due", actions: [["Check draft with the client", CM]], approved: 1850, spent: 1240, planned: 610 },
  { ref: "RH-1987", who: "D. Prosser", type: "Amputation", by: "an insurer", dates: ["6 Feb 2025", "25 Feb 2025", "18 Mar 2025", "Done 8 Dec", "Due 18 Dec"], at: 4, late: true,
    due: "2026-12-18", dueLabel: "Progress report due", actions: [["Finish progress report", CM], ["Chase prosthetics quote", "Clinic"]], approved: 61200, spent: 47900, planned: 9400 },
];

const Budget = ({ approved, spent, planned }: { approved: number; spent: number; planned: number }) => (
  <>
    <span className="bud-bar" aria-hidden="true"><i className="sp" style={{ width: `${(spent / approved) * 100}%` }} /><i className="pl" style={{ width: `${(planned / approved) * 100}%` }} /></span>
    <span className="bud-key"><span><i className="sp" aria-hidden="true" />Spent <b>{gbp(spent)}</b></span><span><i className="pl" aria-hidden="true" />Planned <b>{gbp(planned)}</b></span><span>Left <b>{gbp(approved - spent - planned)}</b></span></span>
  </>
);

/* ---------------- 1. Case overview (hero) ---------------- */
export function CaseOverview() {
  return (
    <div className="screen caseload" data-tabs="">
      <Bar app="NYMO · Case overview" meta={`${COMPANY} · 21 Dec`} />
      <div className="scr-body">
        <div className="case-tabs three" role="tablist" aria-label="Open cases">
          {CASES.map((c, i) => {
            const st = dueStatus(c.due);
            return (
              <button key={c.ref} type="button" role="tab" id={`cs-t-${c.ref}`} aria-controls={`cs-p-${c.ref}`} aria-selected={i === 0} tabIndex={i === 0 ? 0 : -1} data-tab="" className="case-tab">
                <span className="ct-ref">{c.ref}</span><b>{c.who}</b><StatusPill state={st.state} text={st.state === "ok" ? "On track" : st.text} />
              </button>
            );
          })}
        </div>
        {CASES.map((c, i) => {
          const st = dueStatus(c.due);
          const id = `act-${c.ref}`;
          return (
            <div key={c.ref} role="tabpanel" id={`cs-p-${c.ref}`} aria-labelledby={`cs-t-${c.ref}`} hidden={i !== 0} data-tabpanel="" className="case-panel">
              <div className="scr-title">{c.who} · {c.type}</div>
              <div className="scr-sub">Instructed by {c.by} · Case manager {CM}</div>
              <CaseTimeline dates={c.dates} at={c.at} late={c.late} />
              <div className="case-facts">
                <div className={`due-box s-${st.state}`}><span>{c.dueLabel}</span><b>{fmt(c.due, true, true)}</b><StatusPill state={st.state} text={st.text} /></div>
                <div className="miss-box">
                  <span className="ph-label">Open actions</span>
                  {c.actions.map(([what, who], k) => (
                    <div key={what} className="miss-row"><span><b>{what}</b><small>{who}</small></span>
                      {k === 0 ? <Ping id={id} msg={`\u201c${what}\u201d marked as done`} done="Done" label="Done" aria={`Mark as done: ${what}`} ghost /> : null}</div>
                  ))}
                  <PingState id={id} />
                </div>
              </div>
              <div className="bud-box"><span className="bud-head"><span>Approved budget</span><b>{gbp(c.approved)}</b></span><Budget approved={c.approved} spent={c.spent} planned={c.planned} /></div>
            </div>
          );
        })}
        <Note>Made-up clients for illustration.</Note>
      </div>
    </div>
  );
}

/* ---------------- 2. The client at the centre, everyone around them (connected platform) ---------------- */
const PARTIES: [k: string, icon: IconName, label: string, status: string, cap: string][] = [
  ["core", "user", "The client", "J. Whitlock", "The client is at the centre. Their goals, in their own words, sit at the top of the case record and shape everything around it."],
  ["n", "users", "Family", "Update shared", "Family members can be recorded as contacts, with what the client has agreed they may be told."],
  ["e", "pulse", "Therapists", "2 updates in", "Therapists add their own updates and actions. They see the cases they work on, and nothing else."],
  ["s", "shield", "Insurer", "Report released", "Receives the reports, updates and funding requests the case manager releases. Clinical notes stay private unless the case manager decides otherwise."],
  ["w", "folder", "Solicitor", "Report released", "Receives the same released report at the same time as the insurer. The case manager decides what is shared, and when."],
];
export function CaseMap() {
  return (
    <div className="circle" data-circle="">
      <div className="circle-map" role="group" aria-label="The people around one case">
        <svg className="circle-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <circle cx="50" cy="50" r="34" />
          <path d="M50 50 50 10M50 50 90 50M50 50 50 90M50 50 10 50" />
        </svg>
        {PARTIES.map(([k, icon, label, status, cap], i) => (
          <button key={k} type="button" className={`cp cp-${k}`} data-cp="" data-cap={cap} aria-pressed={i === 0}>
            <span className="cp-av" aria-hidden="true"><Icon name={icon} /></span>
            <b>{label}</b><small>{status}</small>
          </button>
        ))}
      </div>
      <p className="circle-cap" aria-live="polite" data-circle-cap="">{PARTIES[0][4]}</p>
    </div>
  );
}

/* ---------------- 3. Immediate Needs Assessment: the due date from the start ---------------- */
// Dates are worked out from the referral date (behaviour: data-ina). The server renders the same
// example the script starts from, so they always agree.
const INA_START = "2026-11-30";
const INA_PLAN: [day: number, label: string, who: string][] = [
  [0, "Referral received", "Case team"], [7, "Visit the client", "Case manager"], [14, "Draft written", "Case manager"], [18, "Checked by a colleague", "Clinical lead"], [21, "Report due", "Both parties"],
];
const addDays = (iso: string, n: number) => { const d = new Date(iso + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
export function InaScreen() {
  return (
    <div className="screen" data-ina="">
      <Bar app="NYMO · Assessments" meta={COMPANY} />
      <div className="scr-body">
        <div className="rx-head">
          <div><div className="scr-title">Immediate Needs Assessment</div><div className="scr-sub">RH-2055 · G. Nield · multiple trauma</div></div>
          <div className="date-field"><label htmlFor="ina-date">Referral date</label><input id="ina-date" type="date" defaultValue={INA_START} min="2026-01-01" max="2027-12-31" data-ina-date="" /></div>
        </div>
        <div className="ina-due"><span><small>Report due, 21 days from referral</small><b data-ina-due="" aria-live="polite">{fmt(addDays(INA_START, 21), true, true)}</b></span><Icon name="calendar" /></div>
        <ol className="ina-plan">
          {INA_PLAN.map(([day, label, who]) => (
            <li key={day} className={day === 21 ? "end" : undefined}><span className="ina-day">Day {day}</span><b>{label}</b><small>{who}</small><time data-ina-day={day}>{fmt(addDays(INA_START, day), false, true)}</time></li>
          ))}
        </ol>
        <p className="scr-sub"><Icon name="pen" className="inl" />Change the referral date to see the plan move. Your team can set its own steps.</p>
      </div>
    </div>
  );
}

/* ---------------- 4. Recommendations and funding decisions ---------------- */
type Fund = "approved" | "waiting" | "declined";
const FUND_WORDS: Record<Fund, ["ok" | "soon" | "hold", string]> = { approved: ["ok", "Approved"], waiting: ["soon", "Waiting"], declined: ["hold", "Declined"] };
const FUNDS: [what: string, cost: number, state: Fund, note: string][] = [
  ["Physiotherapy, 12 sessions", 1080, "approved", "Agreed 4 Nov"],
  ["Occupational therapy, home visits", 1450, "approved", "Agreed 4 Nov"],
  ["Bathroom adaptation survey", 620, "waiting", "Requested 9 Dec"],
  ["Second wheelchair for work", 3900, "declined", "Reason on file"],
];
const FUND_OK = FUNDS.filter((f) => f[2] === "approved").reduce((n, f) => n + f[1], 0);
const FUND_SPENT = 940;
const FundingRows = () => (
  <div data-funding="" data-approved={FUND_OK} data-spent={FUND_SPENT}>
    <div className="fund-tiles">
      <div><small>Approved</small><b data-f-approved="" aria-live="polite">{gbp(FUND_OK)}</b></div>
      <div><small>Spent</small><b>{gbp(FUND_SPENT)}</b></div>
      <div className="hi"><small>Budget left</small><b data-f-left="" aria-live="polite">{gbp(FUND_OK - FUND_SPENT)}</b></div>
    </div>
    <ul className="funds">
      {FUNDS.map(([what, cost, state, note]) => (
        <li key={what} data-cost={cost}><span><b>{what}</b><small data-f-note="">{note}</small></span><span className="fund-cost">{gbp(cost)}</span>
          <span className="fund-st" data-f-state=""><StatusPill state={FUND_WORDS[state][0]} text={FUND_WORDS[state][1]} /></span>
          {state === "waiting" ? <button type="button" className="mini-btn" data-f-approve=""><Icon name="check" /><span>Record approval</span></button> : null}</li>
      ))}
    </ul>
  </div>
);
export function FundingScreen() {
  return (
    <div className="screen">
      <Bar app="NYMO · Funding" meta="RH-2049 · N. Baptiste" />
      <div className="scr-body">
        <div className="scr-title">Recommendations and decisions</div>
        <FundingRows />
        <Note>Example figures for illustration.</Note>
      </div>
    </div>
  );
}

/* ---------------- 5. Goals in the client's own words ---------------- */
const GOALS: { t: string; goal: string; by: string; due: string; doing: [string, string][]; self: [string, number][] }[] = [
  { t: "Cooking", goal: "I want to cook dinner for my daughters again.", by: "Occupational therapist", due: "2027-01-11",
    doing: [["Occupational therapy at home", "Weekly"], ["Lower worktop trial", "Started 1 Dec"]], self: [["Oct", 2], ["Nov", 4], ["Dec", 6]] },
  { t: "Getting out", goal: "I want to get to the shops on my own.", by: "Physiotherapist", due: "2027-01-11",
    doing: [["Outdoor wheelchair practice", "Twice a week"], ["Accessible route planned", "Done 24 Nov"]], self: [["Oct", 1], ["Nov", 3], ["Dec", 5]] },
  { t: "Work", goal: "I want to go back to teaching two days a week.", by: "Vocational adviser", due: "2027-02-15",
    doing: [["Meeting with the school", "14 Jan"], ["Fatigue plan", "In progress"]], self: [["Oct", 1], ["Nov", 1], ["Dec", 3]] },
];
export function GoalsScreen() {
  return (
    <div className="screen" data-tabs="">
      <Bar app="NYMO · Care plan" meta="RH-2041 · J. Whitlock" />
      <div className="scr-body">
        <Tabs id="go" label="Goals" items={GOALS.map((g) => g.t)} />
        {GOALS.map((g, i) => (
          <Panel key={g.t} id="go" i={i}>
            <blockquote className="goal-q">&ldquo;{g.goal}&rdquo;<small>In the client&rsquo;s own words</small></blockquote>
            <dl className="kv"><dt>Responsible</dt><dd>{g.by}</dd><dt>Next review</dt><dd>{fmt(g.due, true, true)}</dd></dl>
            <ul className="docs">{g.doing.map(([a, b]) => <li key={a}><span>{a}</span><span className="scr-sub">{b}</span></li>)}</ul>
            <div className="ph-label" style={{ marginTop: 12 }}>How the client rates it, 0 to 10</div>
            <ul className="load rate">{g.self.map(([m, v]) => <li key={m}><b>{m}</b><span className="load-bar" aria-hidden="true"><i style={{ width: `${v * 10}%` }} /></span><span className="load-t">{v}</span></li>)}</ul>
          </Panel>
        ))}
        <Note />
      </div>
    </div>
  );
}

/* ---------------- 6. Sharing: the case manager ticks what is released ---------------- */
const SHARE: [name: string, meta: string, on: boolean][] = [
  ["Progress report", "Version 3 · approved 18 Dec", true],
  ["Funding request: standing frame hire", "£480 · needs a reply", true],
  ["Goals summary", "Agreed with the client", false],
];
export function SharingScreen() {
  return (
    <div className="screen" data-share="">
      <Bar app="NYMO · Share" meta="RH-2041 · J. Whitlock" />
      <div className="scr-body">
        <div className="rx-head"><div><div className="scr-title">Choose what to release</div><div className="scr-sub">Nothing leaves the case until you release it</div></div><span className="pill pill-info" data-sh-count="">2 selected</span></div>
        <fieldset className="share-set"><legend className="ph-label">Documents</legend>
          {SHARE.map(([n, m, on]) => (
            <label key={n} className="share-row"><input type="checkbox" defaultChecked={on} data-sh-doc={n} /><span className="tick" aria-hidden="true"><Icon name="check" /></span><span><b>{n}</b><small>{m}</small></span></label>
          ))}
          <div className="share-row locked"><span className="tick" aria-hidden="true"><Icon name="lock" /></span><span><b>Clinical notes</b><small>Private to the case team</small></span><span className="sw-status s-hold"><Icon name="lock" />Not shared</span></div>
        </fieldset>
        <fieldset className="share-set two"><legend className="ph-label">Who receives it</legend>
          {["Insurer", "Solicitor"].map((n) => (
            <label key={n} className="share-row"><input type="checkbox" defaultChecked data-sh-to={n} /><span className="tick" aria-hidden="true"><Icon name="check" /></span><span><b>{n}</b></span></label>
          ))}
        </fieldset>
        <button type="button" className="mini-btn" data-sh-go=""><Icon name="mail" /><span>Release to both at the same time</span></button>
        <ol className="tl share-log" data-sh-log="" aria-live="polite" aria-relevant="additions">
          <li><b>5 Oct</b><span>Assessment report released to both parties. Opened by the insurer 5 Oct, by the solicitor 6 Oct</span></li>
        </ol>
      </div>
    </div>
  );
}

/* ---------------- 7. NYMO Smart AI: draft progress report beside the approved version ---------------- */
const NOTES: [n: number, text: string][] = [
  [1, "Visit 8 Dec: \u201cmade pasta with one prompt, seated at the lower worktop\u201d"],
  [2, "Visit 8 Dec: \u201ctired by 4pm, rests before the girls get home\u201d"],
  [3, "Call 10 Dec: \u201cOT happy to move to fortnightly from January\u201d"],
];
export function AiReport() {
  return (
    <div className="ai2" data-ai="">
      <div className="screen ai-doc">
        <Bar app="NYMO Smart AI" meta="From 3 case notes" />
        <div className="scr-body">
          <div className="rx-head"><div className="scr-title">Draft progress report</div><span className="pill pill-warn">Draft</span></div>
          <div className="ai-src">
            <div className="letter" data-ai-draft="">
              <p><span className="src" data-src="1" tabIndex={0}>J. Whitlock can now prepare a simple meal at the lower worktop with one prompt.</span><sup aria-hidden="true">1</sup> <span className="src" data-src="2" tabIndex={0}>Fatigue is still a factor in the late afternoon.</span><sup aria-hidden="true">2</sup></p>
              <p><span className="src" data-src="3" tabIndex={0}>From January, occupational therapy will move to <mark data-edit="fortnightly">weekly</mark> visits.</span><sup aria-hidden="true">3</sup></p>
            </div>
            <ol className="ai-notes" aria-label="Your notes">{NOTES.map(([n, t]) => <li key={n} data-note={n}><b>{n}</b>{t}</li>)}</ol>
          </div>
          <div className="ai-tools">
            <button type="button" className="mini-btn" data-approve=""><Icon name="check" /><span>Approve this version</span></button>
          </div>
          <p className="scr-sub ai-tip"><Icon name="pen" className="inl" />Select a sentence to check it against your notes. One word is wrong: click the highlighted word to correct it.</p>
        </div>
      </div>
      <div className="screen ai-final" data-ai-final="">
        <Bar app="Progress report" meta="Approved version" />
        <div className="scr-body" aria-live="polite">
          <p className="ai-wait" data-ai-wait="">Nothing is final until the case manager approves it.</p>
          <div className="letter" data-ai-out="" hidden></div>
          <div className="stamp" data-approved="" hidden><Icon name="shield" /><div><b>Approved by {CM}</b><small>Case manager · <span data-approved-time=""></span></small></div></div>
          <button type="button" className="mini-btn ghost" data-ai-reset="" hidden style={{ marginTop: 10 }}>Reset example</button>
        </div>
      </div>
    </div>
  );
}

/* ---------------- 8. Caseload dashboard with allocation (platform overview) ---------------- */
const TEAM: [name: string, skill: string, cases: number, cap: number, fit: boolean][] = [
  ["R. Okonjo", "Spinal and orthopaedic", 11, 18, true],
  ["H. Lindley", "Brain injury", 17, 18, false],
  ["T. Mbeki", "Orthopaedic and trauma", 13, 16, true],
];
const DASH: [label: string, rows: [string, string, string][]][] = [
  ["Overdue actions", [["RH-1987 · D. Prosser", "Finish progress report", "2026-12-18"], ["RH-2019 · L. Achebe", "Confirm support rota", "2026-12-19"]]],
  ["Reviews", [["RH-2041 · J. Whitlock", "Three-month review", "2027-01-11"], ["RH-1994 · C. Marlow", "Equipment review", "2027-01-20"]]],
  ["Reports", [["RH-2058 · A. Farouk", "Assessment report", "2026-12-24"], ["RH-2063 · S. Hale", "Assessment report", "2027-01-04"]]],
];
export function CaseloadScreen() {
  return (
    <div className="screen" data-tabs="">
      <Bar app="NYMO · Caseload" meta={`${COMPANY} · 21 Dec`} />
      <div className="scr-body">
        <Tabs id="cl" label="Caseload" items={["New referrals", ...DASH.map((d) => d[0])]} />
        <Panel id="cl" i={0}>
          <div data-alloc="">
            <div className="ref-card"><span><b>RH-2071 · new referral</b><small>Multiple fractures · joint instruction · assessment report due 8 Jan</small></span><span className="pill pill-warn" data-alloc-state="">To allocate</span></div>
            <ul className="team">
              {TEAM.map(([n, skill, c, cap, fit]) => (
                <li key={n}><span><b>{n}</b><small>{skill}</small></span>
                  <span className="team-load"><span className="load-bar" aria-hidden="true"><i style={{ width: `${(c / cap) * 100}%` }} /></span><small><b data-load="" data-cap={cap}>{c}</b> of {cap} cases</small></span>
                  {fit ? <button type="button" className="mini-btn" data-allocate={n}><span>Allocate</span><span className="sr"> to {n}</span></button> : <StatusPill state="hold" text="Near capacity" />}</li>
              ))}
            </ul>
            <p className="ph-status" hidden role="status" data-alloc-out=""><Icon name="check" /><span></span></p>
          </div>
        </Panel>
        {DASH.map(([label, rows], i) => (
          <Panel key={label} id="cl" i={i + 1}>
            <ul className="gp-list">
              {rows.map(([c, w, d]) => { const st = dueStatus(d); return <li key={c}><span className="gp-two"><b>{c}</b><small>{w} · {fmt(d, false, true)}</small></span><StatusPill state={st.state} text={st.text} /></li>; })}
            </ul>
          </Panel>
        ))}
        <Note>Made-up clients and staff for illustration.</Note>
      </div>
    </div>
  );
}

/* ---------------- 9. Independent case manager: week, time, invoices ---------------- */
const WEEK: [when: string, what: string, where: string][] = [
  ["Mon 21 Dec · 10:00", "Home visit · P. Tran", "Reading"],
  ["Tue 22 Dec · 14:00", "Team call · M. Odell", "Zoom"],
  ["Wed 23 Dec · 09:30", "Report writing", "Time blocked out"],
  ["Thu 24 Dec · 11:00", "Review · M. Odell", "Outlook invite sent"],
];
export function IndependentScreen() {
  return (
    <div className="screen" data-tabs="">
      <Bar app="NYMO · My practice" meta="K. Ashdown · Case manager" />
      <div className="scr-body">
        <Tabs id="in" label="My practice" items={["This week", "Time", "Invoices"]} />
        <Panel id="in" i={0}><ul className="diary">{WEEK.map(([w, x, y]) => <li key={w}><b>{w}</b><span>{x}</span><small>{y}</small></li>)}</ul></Panel>
        <Panel id="in" i={1}>
          <div data-time="" data-mins="395">
            <div className="scr-title" style={{ marginTop: 12 }}>P. Tran · December</div>
            <ul className="docs" data-time-list="">
              <li><span>Home visit and travel</span><span className="scr-sub">3 h 10 min</span></li>
              <li><span>Calls with providers</span><span className="scr-sub">1 h 25 min</span></li>
              <li><span>Progress report</span><span className="scr-sub">2 h 00 min</span></li>
            </ul>
            <div className="ct-bill"><span>Total this month: <b data-time-total="" aria-live="polite">6 h 35 min</b></span><button type="button" className="mini-btn" data-time-add=""><Icon name="plus" /><span>Add a 15-minute call</span></button></div>
          </div>
        </Panel>
        <Panel id="in" i={2}>
          <table className="tbl" style={{ marginTop: 10 }}>
            <thead><tr><th scope="col">Case</th><th scope="col">Sent to</th><th scope="col">Amount</th><th scope="col">Status</th></tr></thead>
            <tbody>
              <tr><td>M. Odell</td><td>Insurer</td><td>£1,120</td><td><StatusPill state="ok" text="Paid 10 Dec" /></td></tr>
              <tr><td>P. Tran</td><td>Solicitor</td><td>£860</td><td><StatusPill state="soon" text="Due 4 Jan" /></td></tr>
            </tbody>
          </table>
          <div className="ct-bill"><span>December time for <b>P. Tran</b></span><Ping id="in-inv" msg="Invoice INV-0148 prepared from 6 h 35 min of time and £38 of travel" done="Prepared" label="Prepare invoice" icon="card" /></div>
          <PingState id="in-inv" />
        </Panel>
        <Note>Made-up clients and figures for illustration.</Note>
      </div>
    </div>
  );
}

/* ---------------- 10. Complex injury: providers over a long case ---------------- */
// Eight quarters, Q1 2025 to Q4 2026. from/to are quarter numbers (0 to 7).
const LANES: [name: string, from: number, to: number, status: string, detail: string][] = [
  ["Surgical follow-up", 0, 2, "Finished", "Clinic letters filed to September 2025. No open actions."],
  ["Prosthetics", 1, 7, "Active", "Second socket fitted in October. Quote for a sports limb is waiting for a funding decision."],
  ["Physiotherapy", 0, 7, "Active", "Monthly sessions. Working towards walking the dog on uneven ground."],
  ["Psychology", 2, 5, "Finished", "Twelve sessions completed. The client can ask to restart at any review."],
  ["Back to work", 4, 7, "Active", "Phased return agreed with the employer. Next meeting on 12 January."],
];
export function ComplexScreen() {
  return (
    <div className="screen" data-lanes="">
      <Bar app="NYMO · Case plan" meta="RH-1987 · D. Prosser" />
      <div className="scr-body">
        <div className="rx-head"><div><div className="scr-title">Amputation · year two</div><div className="scr-sub">Select a provider to see where things stand</div></div><StatusPill state="soon" text="1 funding decision waiting" /></div>
        <div className="lanes" role="group" aria-label="Providers over the life of the case">
          <div className="lane-head" aria-hidden="true"><span></span><span>2025</span><span>2026</span></div>
          {LANES.map(([n, a, b, st, detail], i) => (
            <button key={n} type="button" className="lane" data-lane="" data-cap={detail} aria-pressed={i === 1}>
              <b>{n}</b><span className="lane-tr" aria-hidden="true"><i className={st === "Finished" ? "fin" : undefined} style={{ left: `${(a / 8) * 100}%`, width: `${((b - a + 1) / 8) * 100}%` }} /></span><small>{st}</small>
            </button>
          ))}
        </div>
        <p className="case-status" data-lane-cap="" aria-live="polite">{LANES[1][4]}</p>
        <Note />
      </div>
    </div>
  );
}

/* ---------------- 11. Brain and spinal injury: therapy, support, equipment, reviews ---------------- */
export function BrainScreen() {
  return (
    <div className="screen" data-tabs="">
      <Bar app="NYMO · Case record" meta="RH-2019 · L. Achebe" />
      <div className="scr-body">
        <Tabs id="br" label="Case record" items={["Therapy", "Support", "Equipment", "Reviews"]} />
        <Panel id="br" i={0}>
          <ul className="docs-list">
            <li><Icon name="pulse" /><span><b>Speech and language therapy</b><small>Weekly · goal: phone calls with friends</small></span><StatusPill state="ok" text="On plan" /></li>
            <li><Icon name="pulse" /><span><b>Neuropsychology</b><small>Fortnightly · memory strategies at home</small></span><StatusPill state="ok" text="On plan" /></li>
            <li><Icon name="pulse" /><span><b>Physiotherapy</b><small>Paused since 2 Dec · back on 6 Jan</small></span><StatusPill state="hold" text="Paused" /></li>
          </ul>
        </Panel>
        <Panel id="br" i={1}>
          <ul className="docs-list">
            <li><Icon name="users" /><span><b>Morning support</b><small>Mon to Fri, 08:00 to 11:00 · two regular staff</small></span><StatusPill state="ok" text="Covered" /></li>
            <li><Icon name="alert" /><span><b>Weekend support</b><small>Sat 26 Dec has no one confirmed</small></span>
              <Ping id="br-sup" msg="Request sent to the support team lead for Saturday 26 December" done="Asked" label="Ask for cover" icon="mail" ghost /></li>
          </ul>
          <PingState id="br-sup" />
        </Panel>
        <Panel id="br" i={2}>
          <ul className="docs-list">
            <li><Icon name="box" /><span><b>Powered wheelchair</b><small>Service due 15 Jan · supplier booked</small></span><StatusPill state="ok" text="Booked" /></li>
            <li><Icon name="box" /><span><b>Shower chair</b><small>Occupational therapist asked for a larger size</small></span><StatusPill state="soon" text="Funding waiting" /></li>
            <li><Icon name="box" /><span><b>Voice-controlled lighting</b><small>Fitted 20 Nov · training done</small></span><StatusPill state="ok" text="In use" /></li>
          </ul>
        </Panel>
        <Panel id="br" i={3}>
          <ol className="tl" style={{ marginTop: 12 }}>
            <li><b>11 Jan 2027</b><span>Three-month review with the client and family</span></li>
            <li><b>12 Apr 2027</b><span>Support hours and equipment</span></li>
            <li><b>11 Oct 2027</b><span>Yearly review of goals and long-term needs</span></li>
          </ol>
        </Panel>
        <Note />
      </div>
    </div>
  );
}

/* ---------------- 12. Multidisciplinary team: updates become actions ---------------- */
const UPDATES: [who: string, role: string, when: string, text: string, action: string, owner: string][] = [
  ["M. Reid", "Physiotherapist", "Today", "Transfers are steadier. Ready to try the car next.", "Plan a car transfer session", "M. Reid · 8 Jan"],
  ["S. Yusuf", "Occupational therapist", "Fri", "The kitchen rail is loose and needs fixing before Christmas.", "Repair kitchen rail", "Equipment supplier · 23 Dec"],
  ["B. Carrow", "Support worker", "Thu", "Two good mornings in a row using the new routine card.", "Share routine card with weekend staff", "B. Carrow · 24 Dec"],
];
export function MdtScreen() {
  return (
    <div className="screen" data-mdt="">
      <Bar app="NYMO · Team updates" meta="RH-2041 · J. Whitlock" />
      <div className="scr-body">
        <p className="goal-line"><Icon name="clipboard" />Shared goal: &ldquo;I want to cook dinner for my daughters again.&rdquo;</p>
        <ul className="ups">
          {UPDATES.map(([who, role, when, text, action, owner]) => (
            <li key={who}><span className="ups-h"><b>{who}</b><small>{role} · {when}</small></span><p>{text}</p>
              <button type="button" className="mini-btn ghost" data-act={action} data-owner={owner}><Icon name="plus" /><span>Make this an action</span><span className="sr">: {action}</span></button></li>
          ))}
        </ul>
        <div className="ph-label">Actions</div>
        <ul className="docs" data-act-list="" aria-live="polite" aria-relevant="additions">
          <li><span>Confirm wheelchair service visit</span><span className="scr-sub">Mobility supplier · 22 Dec</span></li>
        </ul>
        <p className="scr-sub" style={{ marginTop: 10 }}><Icon name="lock" className="inl" />Outside therapists see only the cases they work on.</p>
      </div>
    </div>
  );
}

/* ---------------- 13. Budgets, time and invoices ---------------- */
export function BudgetScreen() {
  return (
    <div className="screen" data-tabs="">
      <Bar app="NYMO · Costs" meta="RH-2049 · N. Baptiste" />
      <div className="scr-body">
        <Tabs id="bu" label="Costs" items={["Funding", "Time and expenses", "Invoices"]} />
        <Panel id="bu" i={0}><FundingRows /></Panel>
        <Panel id="bu" i={1}>
          <table className="tbl" style={{ marginTop: 10 }}>
            <thead><tr><th scope="col">Date</th><th scope="col">What</th><th scope="col">Time</th><th scope="col">Cost</th></tr></thead>
            <tbody>
              <tr><td>8 Dec</td><td>Home visit</td><td>2 h 15 min</td><td>£214</td></tr>
              <tr><td>8 Dec</td><td>Travel, 34 miles</td><td>1 h 10 min</td><td>£71</td></tr>
              <tr><td>10 Dec</td><td>Call with occupational therapist</td><td>25 min</td><td>£40</td></tr>
              <tr><td>18 Dec</td><td>Progress report</td><td>2 h 30 min</td><td>£238</td></tr>
            </tbody>
          </table>
          <div className="ct-bill"><span>Ready to invoice: <b>£563</b></span><Ping id="bu-inv" msg="Invoice INV-2207 prepared for £563. Check it before you send it" done="Prepared" label="Prepare invoice" icon="card" /></div>
          <PingState id="bu-inv" />
        </Panel>
        <Panel id="bu" i={2}>
          <table className="tbl" style={{ marginTop: 10 }}>
            <thead><tr><th scope="col">Invoice</th><th scope="col">Sent to</th><th scope="col">Amount</th><th scope="col">Status</th></tr></thead>
            <tbody>
              <tr><td>INV-2180</td><td>Insurer</td><td>£1,240</td><td><StatusPill state="ok" text="Paid 12 Dec" /></td></tr>
              <tr><td>INV-2194</td><td>Insurer</td><td>£870</td><td><StatusPill state="soon" text="Due 4 Jan" /></td></tr>
              <tr><td>INV-2171</td><td>Insurer</td><td>£415</td><td><StatusPill state="late" text="Overdue by 6 days" /></td></tr>
            </tbody>
          </table>
        </Panel>
        <Note>Example figures for illustration.</Note>
      </div>
    </div>
  );
}

/* ---------------- 14. Workforce: files, training, competencies ---------------- */
export function WorkforceScreen() {
  return (
    <div className="screen" data-tabs="">
      <Bar app="NYMO · Workforce" meta={COMPANY} />
      <div className="scr-body">
        <Tabs id="wf-s" label="Workforce" items={["Checks", "Training", "Competencies"]} />
        <Panel id="wf-s" i={0}>
          <ul className="gp-list">
            <li><span className="gp-two"><b>R. Okonjo · Case manager</b><small>DBS check, registration and insurance</small></span><StatusPill state="ok" text="Up to date" /></li>
            <li><span className="gp-two"><b>B. Carrow · Support worker</b><small>Driving licence check, due 28 Dec</small></span><StatusPill state="soon" text="Due in 7 days" /></li>
            <li><span className="gp-two"><b>F. Nowak · Associate</b><small>Insurance certificate, ran out 15 Dec</small></span><StatusPill state="late" text="Overdue by 6 days" /></li>
          </ul>
          <div className="ct-bill"><span>F. Nowak is not available for new cases until this is in.</span><Ping id="wf-ask" msg="Request for a new insurance certificate sent to F. Nowak" done="Requested" label="Request it" icon="mail" /></div>
          <PingState id="wf-ask" />
        </Panel>
        <Panel id="wf-s" i={1}>
          <ul className="load">
            {([["Moving and handling", 92], ["Safeguarding", 100], ["Epilepsy awareness", 75]] as [string, number][]).map(([l, v]) => <li key={l}><span className="load-n"><b>{l}</b></span><span className="load-bar" aria-hidden="true"><i style={{ width: `${v}%` }}></i></span><span className="load-t">{v}%</span></li>)}
          </ul>
          <p className="scr-sub" style={{ marginTop: 10 }}>Share of the team with training in date.</p>
        </Panel>
        <Panel id="wf-s" i={2}>
          <table className="tbl" style={{ marginTop: 10 }}>
            <thead><tr><th scope="col">Support for L. Achebe needs</th><th scope="col">Signed off</th></tr></thead>
            <tbody>
              <tr><td>Hoist transfers</td><td>B. Carrow, P. Dunn</td></tr>
              <tr><td>Communication aid</td><td>B. Carrow</td></tr>
              <tr><td>Seizure response</td><td>B. Carrow, P. Dunn, I. Rossi</td></tr>
            </tbody>
          </table>
        </Panel>
        <Note>Made-up staff for illustration.</Note>
      </div>
    </div>
  );
}

export const MOCKS: Partial<Record<MockName, () => ReactNode>> = {
  caseload: CaseloadScreen, indep: IndependentScreen, complex: ComplexScreen, brain: BrainScreen, mdt: MdtScreen, goals: GoalsScreen,
  sharing: SharingScreen, budget: BudgetScreen, ai: AiReport, workforce: WorkforceScreen,
};
