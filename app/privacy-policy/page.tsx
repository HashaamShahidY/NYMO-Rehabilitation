import { A } from "@/components/core/A";
import { ContactDetails, LegalPage, type LegalSection } from "@/components/core/LegalPage";
import { SITE } from "@/lib/site/content";
import { pageMeta } from "@/lib/site/meta";

const intro = "What personal information this website collects, why we need it, and the choices you have.";
export const metadata = pageMeta({ path: "/privacy-policy/", title: "Privacy policy | NYMO Rehabilitation", description: "How Nymo Health Ltd collects, uses and protects the personal information you give on the NYMO Rehabilitation website, and your rights." });

// Describes what the code really does. If the form, the codes or analytics change, change this too.
const SECTIONS: LegalSection[] = [
  { id: "who-we-are", h: "Who we are", body: <>
    <p>{SITE.name} is a product of {SITE.company} (&ldquo;NYMO&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;). We are registered in England and Wales, company number {SITE.companyNo}.</p>
    <p>We are the data controller for the personal information collected through this website. That means we decide how it is used and we are responsible for looking after it.</p>
    <ContactDetails />
  </> },
  { id: "what-this-covers", h: "What this policy covers", body: <>
    <p>This policy is about visitors to this website and people who contact us through it.</p>
    <p>It does not cover case records. The rehabilitation companies and case managers that use NYMO decide how the information in their cases is used, and we handle it on their instructions. If you are a client, or a case includes information about you, please contact the case manager or company dealing with it.</p>
  </> },
  { id: "what-we-collect", h: "What we collect", body: <>
    <p><b>When you send the demo or quote form:</b></p>
    <ul>
      <li>your name, business name, telephone number and email address</li>
      <li>the page and button you used, the type of request, and any plan or setup you chose on the pricing page</li>
      <li>the advert or campaign that brought you here, if the link you followed included it.</li>
    </ul>
    <p><b>When we check your phone or email:</b> we may send you a one-time code. We record that the code was entered correctly.</p>
    <p><b>When you visit:</b> our hosting provider&rsquo;s systems handle technical details such as your IP address, browser type and the pages requested. We also use IP addresses to limit repeated form requests.</p>
    <p><b>With your permission only:</b> information about how you use the site, such as page visits, phone number clicks and form errors. See our <A href="/cookie-policy/">cookie policy</A>.</p>
    <p>If you call us, we will also have the details you give us on the call.</p>
  </> },
  { id: "client-details", h: "Please do not send client details", body: <>
    <p>This website does not ask for any information about a client or a claim. Please do not include client or claim details, medical records or information about anyone&rsquo;s health in the form.</p>
    <p>{SITE.notice}</p>
  </> },
  { id: "why-we-use-it", h: "Why we use it, and our legal reason", body: <>
    <ul>
      <li><b>To reply to you, arrange a demo or prepare a quote.</b> Our legal reason is legitimate interests: answering the request you made, or taking steps you asked for before a contract.</li>
      <li><b>To check that a phone number or email address is yours.</b> Legitimate interests: preventing false enquiries and avoiding contact with the wrong person.</li>
      <li><b>To keep the website secure and working.</b> Legitimate interests: protecting our site and the people who use it.</li>
      <li><b>To understand how the site is used and improve it.</b> Consent: we only do this if you accept analytics, and you can change your mind at any time.</li>
      <li><b>To meet the law.</b> Legal obligation: for example, if a regulator or court requires it.</li>
    </ul>
    <p>You do not have to give us your details. Without them we cannot reply to a form request, but you can still call us.</p>
    <p>We do not make decisions about you by automated means alone.</p>
  </> },
  { id: "who-we-share-it-with", h: "Who we share it with", body: <>
    <p>We do not sell your personal information. We share it only with:</p>
    <ul>
      <li>the NYMO team that handles enquiries</li>
      <li>companies that provide services to us, such as website hosting, email, recording enquiries, and sending one-time codes by text, WhatsApp, phone call or email. They receive only what they need to do that work</li>
      <li>professional advisers, regulators, courts or the police, where the law requires or allows it</li>
      <li>a new owner, if our business or part of it is sold.</li>
    </ul>
    <p>If you choose to receive a code by WhatsApp, WhatsApp also handles your number under its own privacy policy.</p>
  </> },
  { id: "outside-the-uk", h: "Information outside the UK", body: <>
    <p>Some of our service providers may handle information outside the UK. When they do, we make sure it has the protection UK law requires, such as UK adequacy regulations or an approved international data transfer agreement.</p>
  </> },
  { id: "how-long-we-keep-it", h: "How long we keep it", body: <>
    <ul>
      <li><b>Enquiries:</b> for as long as we need to reply and follow up. If you become a customer, we keep them with your account.</li>
      <li><b>One-time codes:</b> each code stops working after 10 minutes.</li>
      <li><b>Your cookie choice:</b> on your own device, until you clear it or change it.</li>
    </ul>
    <p>We may keep some information for longer if the law requires it, or to deal with a complaint or legal claim.</p>
  </> },
  { id: "how-we-protect-it", h: "How we protect it", body: <>
    <p>Information you send through this website is encrypted on its way to us, and access is limited to people who need it for their work. No website can promise complete security. If something goes wrong and it is likely to put you at high risk, we will tell you.</p>
  </> },
  { id: "your-rights", h: "Your rights", body: <>
    <p>Under UK data protection law you can ask us to:</p>
    <ul>
      <li>give you a copy of your personal information</li>
      <li>correct anything that is wrong or incomplete</li>
      <li>delete your information</li>
      <li>limit how we use it</li>
      <li>stop using it, where our legal reason is legitimate interests</li>
      <li>move information you gave us to another organisation, in some cases.</li>
    </ul>
    <p>You can tell us to stop contacting you about NYMO at any time. Where we rely on your consent, you can withdraw it at any time.</p>
    <p>To use any of these rights, call or write to us using the details in section 1. It is normally free, and we will normally reply within one month. We may ask you to confirm who you are. Some rights do not apply in every case. If so, we will explain why.</p>
  </> },
  { id: "complaints", h: "Complaints", body: <>
    <p>If you are unhappy with how we have used your information, please tell us, using the details in section 1. We will confirm that we have your complaint within 30 days, look into it, and tell you the outcome.</p>
    <p>You can also complain to the Information Commissioner&rsquo;s Office (ICO), which oversees data protection in the UK. Visit <a href="https://ico.org.uk/make-a-complaint/">ico.org.uk/make-a-complaint</a> or call <a href="tel:+443031231113">0303 123 1113</a>.</p>
  </> },
  { id: "links", h: "Links to other websites", body: <>
    <p>This site links to other websites, including other NYMO products. They have their own privacy policies, so please read those too.</p>
  </> },
  { id: "changes", h: "Changes to this policy", body: <>
    <p>We will update this page when the way we use personal information changes. The date at the top shows when it last changed.</p>
  </> },
];

export default function Privacy() {
  return <LegalPage path="/privacy-policy/" h1="Privacy policy" intro={intro} updated="22 December 2026" sections={SECTIONS} />;
}
