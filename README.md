# NYMO Rehabilitation website

Marketing site for `nymorehabilitation.co.uk` (domain to be confirmed), built in **Next.js**
(App Router, TypeScript) on the shared NYMO design system (see [DESIGN-SYSTEM.md](DESIGN-SYSTEM.md)).

> **Hold before publishing (from the brief).** NYMO's current rehabilitation page does not mention case
> management, budgets or portals. The product team must confirm the checklist at the end of this file
> before this site goes live on its own domain.

```
app/              routes: home, product pages ([slug]), pricing, book-a-demo, legal, 404, sitemap, robots
components/core/  shared NYMO components (header, footer, sections, case timeline, icons, behaviour runner)
components/site/  this site's interactive product screens (made-up clients only)
lib/core/         shared behaviour (plain JS, re-initialised on each page view)
lib/site/         content and page data, site-specific behaviour, metadata helper
styles/           theme tokens, core library, premium layer, site styles
public/           logo, share image and photos (public/images, credits in public/images/CREDITS.md)
```

## Photos

Real-life photos sit in the product-page heroes, the homepage "Who we support" cards and the
implementation section. They are free Unsplash photos, each checked for readable
names, dates of birth, claim numbers and letterheads (brief), and served as AVIF and WebP at 480,
800 and 1200px wide. Which photo goes where is set in `lib/site/content.ts` (`PAGE_PHOTOS`,
`HOME_PHOTO`, `AUDIENCES`); credits and swap instructions are in `public/images/CREDITS.md`.
Swap in real NYMO team photos when they exist.

## Develop

Node 20.9 or newer.

```
npm install
npm run dev        # http://localhost:3000
npm run build      # production build (every page is prerendered as static HTML)
npm run start      # serve the production build
```

All page copy lives in `lib/site/content.ts`, with the brief's content rules at the top of the
file (who decides what is shared, AI, wording). The signature case timeline is
`components/core/CaseTimeline.tsx`.

## Phone and email checks on the demo form

- **Format** (always on): UK numbers only, premium and 084/087/070 numbers refused, email format,
  a domain that can receive email, and "Did you mean gmail.com?". Rules: `lib/core/contact.ts`.
- **Codes** (a second step after the four fields): text, WhatsApp or phone call, and email. On
  Vercel they are off until these are set in Settings > Environment Variables, then redeploy:

| Variable | Value |
|---|---|
| `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN` | from the Twilio console |
| `TWILIO_VERIFY_SERVICE_SID` | the Verify service (starts `VA`) |
| `NYMO_VERIFY_CHANNELS` | any of `sms,whatsapp,call,email` (default `sms,call`) |
| `NYMO_ENQUIRY_URL` | the Make webhook that fills the Nymo Sales Database sheet. Secret: see below |

`whatsapp` needs an approved WhatsApp business sender on the Verify service; `email` needs a
SendGrid account linked to it. In Twilio, allow the United Kingdom only and keep Fraud Guard on.
In WordPress the theme emails codes itself; Twilio goes in Settings > NYMO verification.

**Sales sheet.** Each finished enquiry is a form-encoded POST with `name`, `email`, `phone`,
`businessName`, `notes` and `leadSource` (always `Nymo Rehabilitation`), the names NYMO's other sites use.
Anyone with the webhook address can write to the sheet and this repository is public, so never
commit it: set it in Vercel, and in `.env.webhook.local` (`NYMO_ENQUIRY_URL=...`, ignored by git) for
the WordPress build. In WordPress it can be changed in Settings > General.

The server checks everything again (`app/api/`, or `wordpress/theme/verify.php`), and an enquiry
without valid codes is refused. `npm run build:wp` overwrites `.next`: run `npm run build` again
before `npm run start`.

## WordPress theme

The same site can be installed on a WordPress site as a theme (an exact copy; page text is
changed here, not in WordPress):

```
npm run build:wp -- --origin=https://nymorehabilitation.co.uk
```

This writes `dist/nymo-rehabilitation-theme.zip`. In wp-admin: Appearance > Themes > Add New Theme >
Upload Theme, then Activate; Settings > Permalinks: Post name. Book a Demo enquiries are emailed
(Settings > General sets the address) and kept under Enquiries. The theme's PHP is in
`wordpress/theme/`; see its `readme.txt`. WordPress must sit at the root of the domain, and the
theme folder must stay named `nymo-rehabilitation`.

## Deploying on Vercel

Import the repository in Vercel: it detects Next.js, so keep the default settings. Every push
to `main` deploys.

Copies served on `*.vercel.app` send `X-Robots-Tag: noindex` (set in `next.config.ts`) so the
staging site is not indexed; the real domain is unaffected. `/thank-you/` is always noindex and is
left out of the sitemap.

## To confirm before launch (from the brief)

Product team: does each of these exist, can it be configured, or is it planned? If most are still
planned, the brief suggests a shorter "register your interest" page.

- [ ] Case records with stages, instructing parties and deadlines
- [ ] Caseload dashboard and allocation by skills and capacity
- [ ] Immediate Needs Assessment templates and the 21-day due date
- [ ] Recommendations linked to funding decisions
- [ ] Case budgets, time, expenses and invoices
- [ ] Insurer and solicitor portals, with a record of when each document was opened
- [ ] Access limited by case for staff, associates and outside therapists
- [ ] NYMO Workforce and NYMO Compliance working with case management
- [ ] The listed integrations: Google Calendar, Outlook, Zoom, Xero, QuickBooks, Stripe

Legal and compliance:

- [ ] The privacy policy, terms and cookie policy: written from what the site does, for NYMO (and its
      legal adviser) to approve. Check the retention wording and the service providers, and add an
      email address (`SITE.email`), which then appears in the policies and footer.
- [ ] An experienced case manager reviews the homepage and the screens.
- [ ] Check that the 21-day line still matches the current Rehabilitation Code.
- [ ] Legal advice on how notes, drafts and reports are stored, because they may have to be disclosed.
- [ ] The Institute of Registered Case Managers must not appear to endorse NYMO. The site does not name it.
- [ ] Approve the exact wording for DTAC, DCB0129, DSP Toolkit, Cyber Essentials and penetration
      testing (`ASSURANCE` and `TRUST` in `content.ts`; shown as text until badges are licensed).

Commercial and marketing:

- [ ] `NYMO_ENQUIRY_URL` in Vercel: until it is set there, the Vercel site shows the thank-you page but
      delivers the enquiry to nobody.
- [ ] Is `nymorehabilitation.co.uk` available, and approved for purchase?
- [ ] Pricing (the site says "priced by quote" for now) and how soon the team calls back.
- [ ] Logo, brand guidelines, contact email and login URL (`SITE.login` points at the NYMO Clinic
      login for now). The company number and registered office come from Companies House.
- [ ] Final copy for the 13 inner pages ("follows separately" in the brief). They reuse the homepage
      copy with short additions.
- [ ] Real product screenshots. The site uses HTML screens with made-up clients and staff.
- [ ] Link NYMO Medico-Legal in the footer when that site is live (`SUITE`), and link here from NYMO
      Clinic's rehabilitation page.
