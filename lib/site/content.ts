// NYMO Rehabilitation: site settings, menus, page data and approved copy.
// Homepage copy is from the handover brief. Inner pages reuse that copy until their own copy
// arrives (brief: "Copy for the other 13 pages follows separately").
// HOLD BEFORE PUBLISHING (brief): NYMO's current rehabilitation page does not mention case
// management, budgets or portals. The product team must confirm the README checklist first.
// Content rules (brief):
// - software only: it never reads as if NYMO assesses, treats or manages injured people
// - say "injury rehabilitation" and "case management" early on every page
// - the case manager decides what is shared, with whom and when; never insurers or solicitors
//   with open access to clinical notes
// - "client" for the injured person, never "patient", "claimant" or "victim"
// - "person with a brain injury" and "wheelchair user"; never "wheelchair-bound",
//   "brain-damaged" or "back to normal"
// - do not suggest that the Institute of Registered Case Managers endorses NYMO
// - made-up clients in every screen; British English
import type { IconName } from "@/components/core/icons";
import type { PhotoRef } from "@/components/site/Photo";

export type Card = { icon?: IconName; t: string; p: string; l: [string, string]; img?: PhotoRef };
export type NavItem = [label: string, href: string, desc: string];
export type NavGroup = { id: string; label: string; promo: { title: string; text: string; href: string; cta: string }; items: NavItem[] };
export type MockName = "caseload" | "indep" | "complex" | "brain" | "mdt" | "goals" | "sharing" | "budget" | "ai" | "workforce" | "security";
export type InnerPage = {
  slug: string; group: string | null; h1: string; title: string; meta: string; lead: string;
  mock: MockName; step: number; eyebrow?: string;
  /** Small case timeline (signature element): the stage this page helps with, and why */
  tl: [stage: number, text: string];
  section: { h2: string; p: string[]; ticks?: string[]; callout?: string };
  features: number[]; related: string[]; faqs: number[];
};

const PLATFORM = "/rehabilitation-case-management-software/";
const INDEP = "/independent-case-manager-software/";
const COMPLEX = "/complex-injury-rehabilitation/";
const BRAIN = "/brain-spinal-injury-rehabilitation/";
const MDT = "/multidisciplinary-care-management/";
const PLANS = "/care-plans-outcomes/";
const PORTALS = "/insurer-solicitor-portals/";
const BUDGETS = "/case-budgets-invoicing/";
const AI = "/ai-documentation-reporting/";
const WORKFORCE = "/workforce-compliance/";
export const SECURITY_PATH = "/security-integrations/";
export const PLATFORM_PATH = PLATFORM;

export const SITE = {
  name: "NYMO Rehabilitation",
  logoSub: "Rehabilitation",
  origin: process.env.NEXT_PUBLIC_SITE_ORIGIN || "https://nymorehabilitation.co.uk", // brief: availability to be checked; the WordPress build can set it
  phone: "0330 088 7169",
  tel: "+443300887169",
  email: "", // to be confirmed by NYMO
  login: "https://app.nymoclinic.co.uk/login", // existing NYMO login: brief says URL to be confirmed
  company: "Nymo Health Ltd",
  // Companies House record; the address is also on NYMO's own Neuro policy pages
  companyNo: "16492528",
  address: "The Exchange, 26 Haslucks Green Road, Shirley, B90 2EL",
  year: 2026,
  slim: "For rehabilitation companies and case managers",
  strap: "Case management software for injury rehabilitation.",
  notice: "NYMO provides software to rehabilitation organisations. We do not provide rehabilitation, case management, legal or medical advice.",
};

// Footer column 6. NYMO Medico-Legal: add the link when that site is live (brief), so it has no href yet.
export const SUITE: [string, string | null][] = [
  ["NYMO Medico-Legal", null],
  ["NYMO Clinic", "https://www.nymoclinic.co.uk/"],
  ["NYMO Care", "https://www.nymocare.co.uk/"],
  ["NYMO Rx", "https://www.nymorx.com/"],
  ["NYMO PMR", "https://www.nymopmr.co.uk/"],
];

// Brief: official badges only where NYMO is licensed to show them, and text otherwise.
export const ASSURANCE: string[] = ["Cyber Essentials", "DSP Toolkit", "DTAC", "DCB0129", "Independently penetration tested"];

// Header menu, in the order the brief sets
export const NAV: NavGroup[] = [
  {
    id: "cases", label: "Case Management",
    promo: { title: "One organised record for each case", text: "What has been agreed, who is responsible, what it costs and what needs to happen next.", href: PLATFORM, cta: "Explore the platform" },
    items: [
      ["Platform overview", PLATFORM, "One case record, from referral to closure"],
      ["Independent case managers", INDEP, "A simpler setup for sole traders and small teams"],
      ["Care plans and outcomes", PLANS, "Goals, interventions, review dates and progress"],
      ["Multidisciplinary working", MDT, "Shared goals, updates and actions across the team"],
      ["AI documentation and reports", AI, "NYMO Smart AI notes and drafts, approved by the case manager"],
    ],
  },
  {
    id: "injury", label: "Injury Types",
    promo: { title: "For cases that run for years", text: "Many providers, changing goals and one funding decision after another.", href: COMPLEX, cta: "See complex injury" },
    items: [
      ["Complex injury", COMPLEX, "Long-running cases with many providers, such as amputation and multiple trauma"],
      ["Brain and spinal injury", BRAIN, "Goals, therapies, support teams, equipment and long-term reviews"],
    ],
  },
  {
    id: "service", label: "Run Your Service",
    promo: { title: "You decide what is shared", text: "Release reports and funding requests. Clinical notes stay private unless you decide otherwise.", href: PORTALS, cta: "See the portals" },
    items: [
      ["Insurer and solicitor portals", PORTALS, "Controlled sharing of reports, updates and funding requests"],
      ["Budgets, costs and invoicing", BUDGETS, "Time, expenses, approved funding and invoices"],
      ["Workforce and compliance", WORKFORCE, "Staff files, training, competencies and checks"],
    ],
  },
];
export const NAV_LINKS: [string, string][] = [["Security", SECURITY_PATH], ["Pricing", "/pricing/"]];
// Descriptions for pages outside the dropdowns (used on "Related" cards)
export const NAV_EXTRA: NavItem[] = [
  ["Security", SECURITY_PATH, "Assurance, data protection, access controls and connected systems"],
  ["Pricing", "/pricing/", "Plans for independent case managers and rehabilitation companies"],
];

// Shared section headings that differ between NYMO sites
export const COPY = {
  faqH2: "Questions case managers ask us",
  ctaH2: "Walk through one of your cases in NYMO",
  ctaP: "Choose a typical case, with names removed. We will show you how the referral, assessment, team, costs and reports would fit together.",
  workflowEb: "Case workflow",
  workflowH2: "From first instruction to case closure",
  workflowLead: "Select a step to see what happens and who is involved. Every step is kept on the same case record.",
  globeLabels: "Client,Therapists,Family,Case manager",
  integrationsH2: "Works with the tools you already use",
  productsH2: "Connect case management with the rest of your service",
  securityH2: "Protect information that could affect a client\u2019s care and claim",
  featuresH2: "The tools your case managers use every day",
};

// FAQs (brief section 14). Answers may contain links (trusted copy).
export const FAQS: [question: string, answerHtml: string][] = [
  ["What is NYMO Rehabilitation?", "It is case management software for UK injury rehabilitation. It brings referrals, assessments, plans, provider updates, costs and reports into one case record."],
  ["Is it suitable for an independent case manager?", "Yes. Sole traders can use it to manage cases, time, reports and invoices, and add more users later."],
  ["Can we use our own Immediate Needs Assessment template?", "We can set up report templates around the format your service uses. Bring an example to your demo."],
  ["Can insurers and solicitors see clinical notes?", "Only if you choose to share them. The case manager controls what is released and to whom."],
  ["Can we accept joint instructions?", "Yes. You can record more than one instructing party and share a report with both at the same time."],
  ["Can it track time, expenses and case budgets?", "Yes. Record time and costs against the case, compare them with approved funding and prepare invoices."],
  ["Can associates and outside therapists use it?", "You can give them limited access to the cases they work on, so they can add updates without seeing everything else."],
  // Brief: keep NYMO Clinic's rehabilitation page for therapy clinics and link the two sites
  ["Is it for physiotherapy clinics?", "If you mainly run therapy appointments, <a href=\"https://www.nymoclinic.co.uk/rehabilitation-clinic-software/\">NYMO Clinic</a> may suit you better. NYMO Rehabilitation is for services that coordinate whole cases."],
  ["How is client data protected?", `Data is held in the UK, access is controlled by role and case, and activity is recorded in an audit trail. Our <a href="${SECURITY_PATH}">security page</a> lists our current assurance.`],
  ["How much does it cost?", "The price depends on your team size and the features you need. <a href=\"/book-a-demo/?intent=quote\" data-intent=\"quote\">Request a quote</a> and we will explain the options."],
];

// Case workflow (brief section 5): seven steps. Third value = who it involves.
export const WORKFLOW: [title: string, text: string, who: string][] = [
  ["Referral", "Record who has instructed you, what they need and when it is due.", "Instructing party and case team"],
  ["Allocation", "Match the case to a case manager with the right skills and capacity.", "Clinical lead"],
  ["Assessment", "Complete the Immediate Needs Assessment and prepare the report.", "Case manager and client"],
  ["Funding", "Record what has been recommended, approved, declined or left outstanding.", "Case manager and funder"],
  ["Rehabilitation plan", "Agree goals with the client and arrange providers.", "Client, case manager and therapists"],
  ["Review", "Track progress, costs and actions, and report on time.", "Case manager and the whole team"],
  ["Closure", "Record outcomes, final costs and any continuing support.", "Client and case manager"],
];

// Platform features (brief section 6). The only cards with icons (brief: icons on feature cards only).
export const FEATURES: Card[] = [
  { icon: "layout", t: "Caseload dashboard", p: "See new referrals, overdue actions, reviews and reports that are coming up.", l: ["Platform overview", PLATFORM] },
  { icon: "clipboard", t: "Goals and care plans", p: "Record goals, responsibilities and review dates, and show progress over time.", l: ["Care plans and outcomes", PLANS] },
  { icon: "users", t: "Team updates", p: "Collect updates from therapists and providers in one place, with clear actions.", l: ["Multidisciplinary working", MDT] },
  { icon: "card", t: "Budgets and costs", p: "Compare approved funding with what has been spent and what is planned.", l: ["Budgets, costs and invoicing", BUDGETS] },
  { icon: "doc", t: "Reports and documents", p: "Build reports from the case record and keep every version together.", l: ["AI documentation and reports", AI] },
  { icon: "folder", t: "Staff and training", p: "Keep staff files, checks, training and competencies up to date.", l: ["Workforce and compliance", WORKFORCE] },
];

// Security and governance (brief section 12)
export const SECURITY: { t: string; p: string }[] = [
  { t: "Access by case", p: "Give staff, associates and outside parties access only to the cases and documents they need." },
  { t: "Clear audit trail", p: "See who viewed, changed or shared a record, and when." },
  { t: "UK data hosting", p: "Client data is held in secure UK cloud infrastructure and handled in line with UK GDPR." },
  { t: "Clinical safety", p: "DCB0129 clinical safety documentation, with support for your own DCB0160 duties." },
];

// Trust strip (brief section 2): the marks alone, each linking to the Security page.
// Add customer logos once written permission is held.
export const TRUST: string[] = ["Cyber Essentials", "DSP Toolkit", "DTAC", "DCB0129 clinical safety", "Independently penetration tested"];

// Connected NYMO products (brief section 10): five tiles
export const PRODUCTS: [name: string, text: string, badge: string, core: boolean][] = [
  ["NYMO Clinic", "Appointments, records and therapy clinic management.", "Cl", false],
  ["NYMO Workforce", "Staff files, training, competencies, rotas and timesheets.", "Wf", false],
  ["NYMO Compliance", "Audits, policies, incidents and action plans.", "Co", false],
  ["NYMO Smart AI", "Notes, reports and letters drafted for approval.", "AI", true],
  ["NYMO Pay", "Online payments for the services you invoice.", "Pay", false],
];
export const PRODUCTS_NOTE = "";
// Name and logo (public/integrations/<logo>.svg, see CREDITS.md there)
export const INTEGRATIONS: [name: string, logo: string][] = [
  ["Google Calendar", "google-calendar"], ["Outlook", "outlook"], ["Zoom", "zoom"],
  ["Xero", "xero"], ["QuickBooks", "quickbooks"], ["Stripe", "stripe"],
];

export const IMPLEMENTATION: [string, string][] = [
  ["Plan", "We learn how you take referrals, report, charge and manage your team."],
  ["Configure", "We set up case stages, deadlines, report templates and access rules."],
  ["Move and train", "We help import open cases and train each team."],
  ["Go live", "You start work with UK-based support on hand."],
];

export const CONNECTED = [
  "A serious injury can bring together therapists, support workers, equipment suppliers, family members, an insurer and a solicitor. Updates arrive by email, phone and letter, and the case manager has to hold it all together.",
  "NYMO gives each case one organised record. You can see what has been agreed, who is responsible, what it costs and what needs to happen next.",
];
export const PORTAL_TEXT = "Insurers and solicitors need reports, updates and funding requests. They do not need open access to the whole record. You choose what to share, who receives it and when.";
export const PORTAL_LIST = ["Release a report to both parties at the same time", "Send funding requests and record the response", "Keep clinical notes private unless you decide otherwise", "See when each document was shared and opened"];
export const AI_LINE = "The AI does not decide what support a client needs. Recommendations stay with the case manager.";
export const CONTROL_LINE = "The case manager decides what is shared, with whom and when.";

/* ---------- real-life photos ----------
   Brief: case managers and therapists working with people at home and in the community. No crash
   scenes, hospital beds, empty wheelchairs, brain scans, gavels, money or before-and-after stories.
   Files: public/images, credits: public/images/CREDITS.md */
const PH = {
  outdoors: ["friends-outdoors", "Four friends meeting at an outdoor café table, two of them using wheelchairs"],
  visit: ["home-visit", "Two women talking on a sofa at home, one holding a tablet"],
  laptop: ["at-the-laptop", "Three men working at a laptop, one with prosthetic arms and using a wheelchair"],
  exercise: ["home-exercise", "A woman using a wheelchair lifts a small weight at home while a man guides her arm"],
  orthotics: ["orthotics-fitting", "Two people choosing the colour of an ankle and foot support on a tablet"],
  kitchen: ["kitchen-at-home", "A man using a wheelchair drying a plate in a kitchen, with a woman at the sink"],
  discussion: ["case-discussion", "A woman and a man talking across a table with papers and a laptop"],
  tea: ["talk-over-tea", "An older woman smiling and talking to a visitor over a cup of tea"],
  arm: ["arm-therapy", "Hands guiding someone's arm as they pull on a stretch band"],
  costs: ["finance-notes", "Someone going through figures on a clipboard beside a laptop"],
  office: ["reporting-office", "A team at work on laptops in an open-plan office"],
  typing: ["typing-laptop", "Hands typing on a laptop at a table"],
} satisfies Record<string, PhotoRef>;

export const HOME_PHOTO: PhotoRef = PH.arm;
export const PAGE_PHOTOS: Record<string, PhotoRef> = {
  [PLATFORM]: PH.outdoors, [INDEP]: PH.visit, [COMPLEX]: PH.laptop, [BRAIN]: PH.exercise, [MDT]: PH.orthotics,
  [PLANS]: PH.kitchen, [PORTALS]: PH.discussion, [BUDGETS]: PH.costs, [AI]: PH.tea, [WORKFORCE]: PH.office,
  [SECURITY_PATH]: PH.typing,
};

// Who we support (brief section 4): whole card clickable, no icons
export const AUDIENCES: Card[] = [
  { t: "Rehabilitation companies", p: "Allocate referrals, balance caseloads and see progress across every case manager.", l: ["Platform overview", PLATFORM], img: PH.outdoors },
  { t: "Independent case managers", p: "Keep your cases, time, reports and invoices in order without an office team.", l: ["Independent case managers", INDEP], img: PH.visit },
  { t: "Complex injury services", p: "Manage long-running cases with many providers, goals and funding decisions.", l: ["Complex injury", COMPLEX], img: PH.laptop },
  { t: "Brain and spinal injury specialists", p: "Follow therapy, support, equipment and reviews over months or years.", l: ["Brain and spinal injury", BRAIN], img: PH.exercise },
];

/* Inner pages (sitemap 2-12). Built from the shared parts: short hero, problem, workflow with
   screens, feature cards, related pages, FAQs, final call to action.
   `step` = which workflow step opens first. `mock` = which interactive screen. */
export const INNER: InnerPage[] = [
  {
    slug: PLATFORM, group: "Case Management", h1: "Rehabilitation case management software",
    title: "Rehabilitation Case Management Software | Platform | NYMO",
    meta: "One case record for injury rehabilitation, from referral to closure. Allocate cases, follow assessments, goals, costs and reports across every case manager.",
    lead: "Injury rehabilitation case management on one record: referrals, allocation, assessments, funding, goals, reviews and reports, from first instruction to case closure.",
    mock: "caseload", step: 0, eyebrow: "Platform overview",
    tl: [0, "The platform follows the case through every stage, from the first referral to the final report."],
    section: { h2: "Many people, one clear picture of the case", p: CONNECTED,
      ticks: ["See new referrals, overdue actions, reviews and reports that are coming up", "Match each case to a case manager with the right skills and capacity", "Follow every case on one timeline, from first instruction to closure"] },
    features: [0, 1, 2, 3, 4, 5], related: [PLANS, BUDGETS, PORTALS], faqs: [0, 4, 6, 8],
  },
  {
    slug: INDEP, group: "Case Management", h1: "Independent case manager software",
    title: "Independent Case Manager Software UK | NYMO Rehabilitation",
    meta: "Case management software for independent case managers in injury rehabilitation. Keep cases, time, reports and invoices in order without an office team.",
    lead: "Injury rehabilitation case management for sole traders and small teams: your cases, time, reports and invoices in order, without an office team.",
    mock: "indep", step: 5, eyebrow: "For independent case managers",
    tl: [3, "Working alone, reviews and reports are easy to lose track of. Every date is on one list."],
    section: { h2: "Your whole practice, without an office team",
      p: ["When you work for yourself, the visits, the reports, the time sheet and the invoice are all yours to remember. NYMO keeps them together, case by case.", "Start with the setup you need now, and add more users later if your practice grows."],
      ticks: ["See this week\u2019s visits, reviews and report dates in one place", "Record time and expenses against the right case as you go", "Prepare invoices from the time and costs you have recorded"] },
    features: [0, 1, 3, 4], related: [BUDGETS, AI, "/pricing/"], faqs: [1, 2, 5, 9],
  },
  {
    slug: COMPLEX, group: "Injury Types", h1: "Complex injury rehabilitation software",
    title: "Complex Injury Rehabilitation Software | NYMO",
    meta: "Case management software for complex injury rehabilitation, such as amputation and multiple trauma: many providers, goals and funding decisions in one record.",
    lead: "Case management software for complex injury rehabilitation: long-running cases, such as amputation and multiple trauma, with many providers, goals and funding decisions.",
    mock: "complex", step: 4, eyebrow: "Complex injury",
    tl: [2, "Goals change as a long case moves on. Each version, and the reason for it, stays on the record."],
    section: { h2: "Keep a long case in good order",
      p: ["After an amputation or multiple trauma, a case can involve many providers over several years. People change, plans change and new funding is requested along the way.", "NYMO keeps the providers, goals and funding decisions on one case record, so anyone who joins the case can see what has happened and why."],
      ticks: ["See which providers are involved now, and who comes next", "Link each stage of the plan to its goals and its funding", "Hand a case over without losing its history"] },
    features: [1, 2, 3], related: [BRAIN, MDT, BUDGETS], faqs: [0, 4, 6],
  },
  {
    slug: BRAIN, group: "Injury Types", h1: "Brain and spinal injury rehabilitation software",
    title: "Brain and Spinal Injury Rehabilitation Software | NYMO",
    meta: "Case management software for brain and spinal injury rehabilitation. Follow goals, therapies, support teams, equipment and long-term reviews in one record.",
    lead: "Case management software for brain and spinal injury rehabilitation: goals, therapies, support teams, equipment and reviews, over months or years.",
    mock: "brain", step: 5, eyebrow: "Brain and spinal injury",
    tl: [3, "Long-term reviews are planned from the start, so they stay in view when the case is quiet."],
    section: { h2: "Follow therapy, support, equipment and reviews together",
      p: ["Rehabilitation for a person with a brain injury, or for someone with a spinal injury, often continues for years. Therapy, daily support and equipment all affect each other.", "NYMO shows them side by side, with the goals the client has chosen and the date each part will be reviewed."],
      ticks: ["Keep therapy, support and equipment on one case record", "See equipment that needs a service, a repair or a new assessment", "Plan long-term reviews and see them coming"] },
    features: [1, 2, 5], related: [COMPLEX, PLANS, MDT], faqs: [0, 6, 3],
  },
  {
    slug: MDT, group: "Case Management", h1: "Multidisciplinary care management software",
    title: "Multidisciplinary Care Management Software | NYMO",
    meta: "Bring the injury rehabilitation team together: shared goals, therapist and provider updates, and clear actions with a name and a date on each one.",
    lead: "Case management for the whole injury rehabilitation team: shared goals, updates from every provider, and actions with a name and a date.",
    mock: "mdt", step: 4, eyebrow: "Multidisciplinary working",
    tl: [2, "Everyone works towards the same goals, and their updates arrive in the same place."],
    section: { h2: "One place for updates, and a clear next action",
      p: ["Updates arrive by email, phone and letter, and the case manager has to hold it all together. NYMO collects updates from therapists and providers in one place, beside the goals they relate to.", "Give associates and outside therapists limited access to the cases they work on, so they can add updates without seeing everything else."],
      ticks: ["Collect updates from therapists and providers in one place", "Turn an update into an action, with an owner and a date", "Give each person access only to the cases they work on"],
      callout: CONTROL_LINE },
    features: [2, 1, 4], related: [PLANS, BRAIN, PORTALS], faqs: [6, 3, 0],
  },
  {
    slug: PLANS, group: "Case Management", h1: "Rehabilitation care plans and outcomes",
    title: "Rehabilitation Care Plans and Outcomes Software | NYMO",
    meta: "Record injury rehabilitation goals in the client\u2019s own words, with interventions, responsibilities and review dates, and show progress over time.",
    lead: "Injury rehabilitation goals, interventions, review dates and progress, kept with the rest of the case management record.",
    mock: "goals", step: 4, eyebrow: "Care plans and outcomes",
    tl: [2, "Agree the goals with the client, then carry them through every review and report."],
    section: { h2: "Show progress towards the goals that matter to the client",
      p: ["Set goals in the client\u2019s own words, agree how progress will be reviewed and bring updates from the whole team into one view.", "Each goal shows who is responsible, what is being done and when it will be looked at again."],
      ticks: ["Record goals, responsibilities and review dates", "Keep the client\u2019s own view of progress beside the team\u2019s updates", "Use the same goals in your progress reports"] },
    features: [1, 2, 4], related: [MDT, BRAIN, AI], faqs: [0, 6, 2],
  },
  {
    slug: PORTALS, group: "Run Your Service", h1: "Insurer and solicitor portals",
    title: "Insurer and Solicitor Portals for Case Managers | NYMO",
    meta: "Share injury rehabilitation reports, updates and funding requests with insurers and solicitors. The case manager decides what is shared, with whom and when.",
    lead: "Controlled sharing for injury rehabilitation case management: release reports, updates and funding requests, and keep the rest of the record private.",
    mock: "sharing", step: 3, eyebrow: "Portals",
    tl: [4, "Release the approved report to both parties at the same time, and see when it was opened."],
    section: { h2: "Share the right information, and keep control of the rest", p: [PORTAL_TEXT], ticks: PORTAL_LIST, callout: CONTROL_LINE },
    features: [4, 3, 0], related: [BUDGETS, SECURITY_PATH, AI], faqs: [3, 4, 8],
  },
  {
    slug: BUDGETS, group: "Run Your Service", h1: "Case budgets, costs and invoicing",
    title: "Case Budgets, Costs and Invoicing Software | NYMO",
    meta: "Track time, expenses, approved funding and invoices for each injury rehabilitation case. See what is agreed, what is waiting and how much budget remains.",
    lead: "Time, expenses, approved funding and invoices for each injury rehabilitation case, kept with the case management record.",
    mock: "budget", step: 3, eyebrow: "Budgets and costs",
    tl: [1, "Every recommendation in the assessment is linked to its funding decision."],
    section: { h2: "Know what has been approved before you spend",
      p: ["Link each recommendation to its funding decision. See what is agreed, what is waiting and how much of the budget remains.", "Record time and costs against the case, compare them with approved funding and prepare invoices."],
      ticks: ["See what has been approved, declined or left outstanding", "Compare approved funding with what has been spent and what is planned", "Prepare invoices from recorded time and expenses"] },
    features: [3, 0, 4], related: [PORTALS, INDEP, "/pricing/"], faqs: [5, 4, 9],
  },
  {
    slug: AI, group: "Case Management", h1: "AI documentation and reporting",
    title: "AI Documentation for Rehabilitation Case Managers | NYMO",
    meta: "NYMO Smart AI turns injury rehabilitation case notes into draft progress reports and letters. The case manager checks, edits and approves every version.",
    lead: "NYMO Smart AI for injury rehabilitation case management: visit notes turned into draft reports and letters, for the case manager to check and approve.",
    mock: "ai", step: 5, eyebrow: "NYMO Smart AI",
    tl: [4, "Drafts are built from the case record. Only the version you approve becomes the report."],
    section: { h2: "Get from visit notes to a first draft sooner",
      p: ["NYMO Smart AI helps turn your notes into structured drafts of progress reports and letters. You check the facts, edit the wording and approve the final version.", "Drafts start from the notes on the case record, and every version is kept with the case. Nothing is final until the case manager approves it."],
      callout: AI_LINE },
    features: [4, 1, 2], related: [PLANS, PORTALS, SECURITY_PATH], faqs: [2, 3, 8],
  },
  {
    slug: WORKFORCE, group: "Run Your Service", h1: "Workforce and compliance management",
    title: "Workforce and Compliance for Rehabilitation Teams | NYMO",
    meta: "Keep staff files, checks, training and competencies up to date for your injury rehabilitation case managers and support workers, beside the caseload.",
    lead: "Staff files, training, competencies and checks for injury rehabilitation teams, kept beside your case management.",
    mock: "workforce", step: 1, eyebrow: "Workforce and compliance",
    tl: [0, "Allocate each referral knowing that the case manager\u2019s checks and training are up to date."],
    section: { h2: "Keep staff files, checks and training up to date",
      p: ["Clients, families and funders rely on the people you send. NYMO keeps staff files, checks, training and competencies in one place, and shows what is due before it runs out.", "NYMO Workforce adds rotas and timesheets. NYMO Compliance adds audits, policies, incidents and action plans."],
      ticks: ["See checks and training that are due to expire", "Match competencies to the support a client needs", "Keep one file for each employee and associate"] },
    features: [5, 0, 2], related: [PLATFORM, MDT, SECURITY_PATH], faqs: [6, 8, 0],
  },
  {
    slug: SECURITY_PATH, group: null, h1: "Security and integrations",
    title: "Security and Integrations | NYMO Rehabilitation",
    meta: "How NYMO protects injury rehabilitation case records: UK hosting, access by case, a clear audit trail, clinical safety and the tools it connects with.",
    lead: "Assurance, data protection, access controls and connected systems for injury rehabilitation case management.",
    mock: "security", step: 5,
    tl: [4, ""],
    section: { h2: COPY.securityH2, p: ["Data is held in the UK, access is controlled by role and case, and activity is recorded in an audit trail."] },
    features: [], related: [PORTALS, AI, "/pricing/"], faqs: [8, 3, 6],
  },
];

export const ALL_PAGES: [path: string, name: string][] = [
  ["/", "Homepage"], ...INNER.map((p): [string, string] => [p.slug, p.h1]),
  ["/pricing/", "Pricing"], ["/book-a-demo/", "Book a demo"],
  ["/privacy-policy/", "Privacy policy"], ["/cookie-policy/", "Cookie policy"], ["/terms/", "Terms and conditions"], ["/accessibility/", "Accessibility"],
];
