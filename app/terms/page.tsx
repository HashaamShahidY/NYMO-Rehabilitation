import { A } from "@/components/core/A";
import { ContactDetails, LegalPage, type LegalSection } from "@/components/core/LegalPage";
import { SITE } from "@/lib/site/content";
import { pageMeta } from "@/lib/site/meta";

const intro = "The terms that apply when you use this website.";
export const metadata = pageMeta({ path: "/terms/", title: "Terms and conditions | NYMO Rehabilitation", description: "The terms and conditions for using the NYMO Rehabilitation website, from Nymo Health Ltd, maker of case management software for injury rehabilitation." });

const SECTIONS: LegalSection[] = [
  { id: "about-us", h: "About us", body: <>
    <p>This website is run by {SITE.company} (&ldquo;NYMO&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;). We are registered in England and Wales, company number {SITE.companyNo}.</p>
    <ContactDetails />
  </> },
  { id: "these-terms", h: "These terms", body: <>
    <p>By using this website you accept these terms. If you do not accept them, please do not use the site.</p>
    <p>They cover this website only. If you buy {SITE.name} software, a separate customer agreement covers the software, its price, support and data processing. If the two differ about the software, the customer agreement applies.</p>
    <p>Our <A href="/privacy-policy/">privacy policy</A> and <A href="/cookie-policy/">cookie policy</A> explain how we use personal information and cookies.</p>
  </> },
  { id: "who-it-is-for", h: "Who this website is for", body: <>
    <p>This website is for rehabilitation companies, independent case managers and others who work in injury rehabilitation in the UK. It is not a service for people who are looking for rehabilitation, or for help with an injury or a claim.</p>
    <p><b>{SITE.notice}</b></p>
    <p>Do not use this website or its form to refer a client, send case documents or ask for help with an injury. We cannot act on messages of that kind. In an emergency, call 999.</p>
  </> },
  { id: "not-advice", h: "Information, not advice", body: <>
    <p>The content here is general information about our software. It is not rehabilitation, medical, legal or professional advice, and it does not replace a case manager&rsquo;s own judgement.</p>
    <p>The screens, names and records shown on this site are examples with made-up clients. Screens in the software may look different.</p>
  </> },
  { id: "products-and-prices", h: "Products, features and prices", body: <>
    <p>We try to keep descriptions and prices correct, but features and plans can change. Some features depend on your plan, your set-up or other providers.</p>
    <p>Prices on this site are a guide, are shown before VAT unless we say otherwise, and are not an offer you can accept. A contract is made only when you and we agree one in writing.</p>
  </> },
  { id: "enquiries", h: "Demo and quote requests", body: <>
    <p>When you send us a request, please:</p>
    <ul>
      <li>give your own details, or those of an organisation you are allowed to act for</li>
      <li>make sure they are correct</li>
      <li>leave out client and claim details.</li>
    </ul>
    <p>We may send a code to your phone or email to check that it is yours. Sending a request does not commit you to buying anything, and does not commit us to supply.</p>
  </> },
  { id: "acceptable-use", h: "Using the site fairly", body: <>
    <p>You must not:</p>
    <ul>
      <li>break the law or harm anyone through this site</li>
      <li>send false details, use someone else&rsquo;s phone number or email address, or send automated requests</li>
      <li>try to get into parts of the site, its servers or accounts that you are not allowed to use</li>
      <li>send viruses or other harmful code, or try to overload the site</li>
      <li>copy large parts of the site by automated means without our written permission.</li>
    </ul>
    <p>We may block access for anyone who breaks these rules.</p>
  </> },
  { id: "our-content", h: "Our content and name", body: <>
    <p>We own, or have permission to use, the text, design, graphics, software and logos on this site. You may view pages, and print or save copies for your own use or to help your organisation decide about NYMO.</p>
    <p>Please ask us first before using our content, name or logo in any other way. Other names and logos belong to their owners.</p>
  </> },
  { id: "other-websites", h: "Links to other websites", body: <>
    <p>Where we link to websites run by others, we do so for your information. We do not control them and are not responsible for what they contain.</p>
  </> },
  { id: "availability", h: "Keeping the site running", body: <>
    <p>This website is free to use. We do not promise that it will always be available or free of errors, and we may change, pause or remove any part of it. Please use up-to-date security software on your own devices.</p>
  </> },
  { id: "our-responsibility", h: "Our responsibility to you", body: <>
    <p>Nothing in these terms limits our responsibility for death or personal injury caused by our negligence, for fraud, or for anything else the law does not allow us to limit.</p>
    <p>Apart from that, and as far as the law allows, if you use this website for business we are not responsible for:</p>
    <ul>
      <li>loss of profit, sales, business, data or reputation</li>
      <li>loss that neither of us could reasonably have expected</li>
      <li>loss caused by relying on general information on this site, or by the site being unavailable.</li>
    </ul>
    <p>This section is about the website only. Our responsibility for the software is set out in the customer agreement. If you are using the site as a consumer, your legal rights are not affected.</p>
  </> },
  { id: "changes", h: "Changes to these terms", body: <>
    <p>We may update these terms. The version on this page applies when you use the site, and the date at the top shows when it last changed.</p>
  </> },
  { id: "law", h: "The law that applies", body: <>
    <p>These terms are governed by the law of England and Wales, and its courts will deal with any dispute. If you are a consumer living in Scotland or Northern Ireland, you can also use the courts there.</p>
  </> },
];

export default function Terms() {
  return <LegalPage path="/terms/" h1="Terms and conditions" intro={intro} updated="22 December 2026" sections={SECTIONS} />;
}
