// Site chrome shared by every page: skip link, header with mega menus, mobile drawer,
// footer and cookie banner. Behaviour: lib/core/behaviour.js.
// Brief: slim bar above the menu (phone + audience line) that hides on scroll; Log in and
// Book a Demo on the right; the book-a-demo page swaps the button for the phone number.
import { A } from "./A";
import { Icon } from "./Icon";
import { ASSURANCE, NAV, NAV_LINKS, SITE, SUITE } from "@/lib/site/content";

const cur = (href: string, path: string) => (href === path ? ({ "aria-current": "page" } as const) : {});

export function Logo({ white = false }: { white?: boolean }) {
  return (
    <A className="logo" href="/" aria-label={`${SITE.name} home`}>
      <svg className="logo-mark" viewBox="0 0 34 34" aria-hidden="true">
        <rect width="34" height="34" rx="9" fill={white ? "#fff" : "var(--primary)"} />
        <path d="M10.5 24V10.5L23.5 24V10.5" fill="none" stroke={white ? "var(--navy-deep)" : "#fff"} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="23.5" cy="10.5" r="3.2" fill="var(--accent)" />
      </svg>
      <span className="logo-word"><b>NYMO</b><span>{SITE.logoSub}</span></span>
    </A>
  );
}

export function Header({ path, demoPage = false }: { path: string; demoPage?: boolean }) {
  return (
    <>
      <a className="skip" href="#main">Skip to main content</a>
      <div className="site-top">
        {/* Slim bar: hides on scroll (core CSS: .site-top.scrolled) */}
        <div className="topbar"><div className="wrap">
          <span className="tb-line">{SITE.slim}</span>
          <a href={`tel:${SITE.tel}`} data-loc="topbar" aria-label={`Call us on ${SITE.phone}`}><Icon name="phone" />{SITE.phone}</a>
        </div></div>
        <header className="hdr"><div className="wrap hdr-in">
          <Logo />
          <nav className="nav" aria-label="Main">
            {NAV.map((g) => {
              const active = g.items.some((i) => i[1] === path);
              return (
                <div data-menu="" key={g.id}>
                  <button type="button" className="navbtn" aria-expanded="false" aria-controls={`mm-${g.id}`} {...(active ? { "aria-current": "page" as const } : {})}>{g.label}<Icon name="chev" /></button>
                  <div className="mega" id={`mm-${g.id}`}><div className="wrap"><div className="mega-card">
                    <div className="mega-col"><h4>{g.label}</h4>
                      {g.items.map((i) => (
                        <A key={i[1]} className="mi" href={i[1]} {...cur(i[1], path)}><span><b>{i[0]}</b><small>{i[2]}</small></span></A>
                      ))}
                    </div>
                    <div className="mega-promo"><b>{g.promo.title}</b><p>{g.promo.text}</p><A className="btn btn-white btn-sm" href={g.promo.href}>{g.promo.cta}<Icon name="arrow" /></A></div>
                  </div></div></div>
                </div>
              );
            })}
            {NAV_LINKS.map((l) => <A key={l[1]} className="navbtn" href={l[1]} {...cur(l[1], path)}>{l[0]}</A>)}
          </nav>
          <div className="hdr-right">
            <a className="hdr-login" href={SITE.login}>Log in</a>
            {demoPage
              ? <a className="hdr-phone keep" href={`tel:${SITE.tel}`} data-loc="header" aria-label={`Call us on ${SITE.phone}`}><Icon name="phone" /><span className="hp-num">{SITE.phone}</span><span className="hp-short">Call us</span></a>
              : <a className="btn btn-primary btn-sm" href="/book-a-demo/">Book a Demo<Icon name="arrow" /></a>}
            <button type="button" className="burger" aria-label="Open menu" aria-expanded="false" aria-controls="drawer"><Icon name="menu" /></button>
          </div>
        </div></header>
      </div>
      <div className="drawer" id="drawer" role="dialog" aria-modal="true" aria-label="Menu">
        <div className="drawer-top"><Logo /><button type="button" className="burger drawer-close" aria-label="Close menu" style={{ display: "inline-flex" }}><Icon name="x" /></button></div>
        <div className="drawer-body">
          {NAV.map((g) => (
            <div className="d-acc" key={g.id}>
              <button type="button" data-disclosure="" aria-expanded="false" aria-controls={`dm-${g.id}`}>{g.label}<Icon name="chev" /></button>
              <div className="d-panel" id={`dm-${g.id}`} hidden>{g.items.map((i) => <A key={i[1]} href={i[1]}>{i[0]}<small>{i[2]}</small></A>)}</div>
            </div>
          ))}
          {NAV_LINKS.map((l) => <A key={l[1]} className="d-link" href={l[1]}>{l[0]}</A>)}
          <div className="drawer-foot">
            <a className="btn btn-outline" href={`tel:${SITE.tel}`} data-loc="menu"><Icon name="phone" />Call {SITE.phone}</a>
            <a className="btn btn-outline" href={SITE.login}>Log in</a>
          </div>
        </div>
      </div>
    </>
  );
}

function FooterCol({ id, title, items }: { id: string; title: string; items: [string, string | null][] }) {
  return (
    <div className="ftr-col">
      {/* Desktop shows the plain heading; the toggle exists only where the column folds (mobile) */}
      <h2><span className="ftr-h">{title}</span><button type="button" className="ftr-tog" data-disclosure="" aria-expanded="false" aria-controls={`fc-${id}`}>{title}<Icon name="chev" /></button></h2>
      <ul id={`fc-${id}`}>
        {items.map((i) => <li key={i[0]}>{i[1] ? <A href={i[1]}>{i[0]}</A> : <span className="soon">{i[0]}</span>}</li>)}
      </ul>
    </div>
  );
}

export function Footer() {
  return (
    <>
      <footer className="ftr">
        <div className="wrap">
          <div className="ftr-cols">
            <div className="ftr-brand"><Logo white /><p>{SITE.strap}</p>
              <div className="contact">
                <a href={`tel:${SITE.tel}`} data-loc="footer"><Icon name="phone" />{SITE.phone}</a>
                {/* Email: to be confirmed by NYMO */}
                {SITE.email ? <a href={`mailto:${SITE.email}`}><Icon name="mail" />{SITE.email}</a> : null}
              </div>
              <a className="btn btn-primary" href="/book-a-demo/">Book a Demo<Icon name="arrow" /></a></div>
            {NAV.map((g) => <FooterCol key={g.id} id={g.id} title={g.label} items={g.items.map((i): [string, string] => [i[0], i[1]])} />)}
            <FooterCol id="co" title="Company" items={[["Security and integrations", "/security-integrations/"], ["Pricing", "/pricing/"], ["Book a demo", "/book-a-demo/"]]} />
            <FooterCol id="suite" title="NYMO Health Suite" items={SUITE} />
          </div>
          {/* Brief: official badges only where NYMO is licensed to show them; text until then */}
          <div className="assure"><span>Assurance</span>{ASSURANCE.map((a) => <A key={a} href="/security-integrations/">{a}</A>)}</div>
          <div className="notice"><p>{SITE.notice}</p></div>
          <div className="legal">
            <p>&copy; {SITE.year} {SITE.company}. All rights reserved.<br />Registered in England and Wales, company number {SITE.companyNo}. Registered office: {SITE.address}.</p>
            <ul>
              <li><A href="/privacy-policy/">Privacy policy</A></li><li><A href="/cookie-policy/">Cookie policy</A></li>
              <li><button type="button" data-cookie-settings="">Cookie settings</button></li>
              <li><A href="/terms/">Terms and conditions</A></li><li><A href="/accessibility/">Accessibility</A></li>
            </ul>
          </div>
        </div>
      </footer>
      <div className="cookie" id="cookie" role="region" aria-label="Cookie choices">
        <b>Cookies on this site</b>
        <p>We use essential cookies to make this site work. With your permission we also use analytics cookies to see how the site is used. <A href="/cookie-policy/">Cookie policy</A> and <A href="/privacy-policy/">privacy policy</A></p>
        <div className="btn-row"><button type="button" className="btn btn-primary btn-sm" data-consent="all">Accept analytics</button><button type="button" className="btn btn-outline btn-sm" data-consent="essential">Essential only</button></div>
      </div>
    </>
  );
}
