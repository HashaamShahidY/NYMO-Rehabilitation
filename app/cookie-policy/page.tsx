import { A } from "@/components/core/A";
import { UtilityPage } from "@/components/core/UtilityPage";
import { pageMeta } from "@/lib/site/meta";

const intro = "What this website stores on your device and how to change your choice.";
export const metadata = pageMeta({ path: "/cookie-policy/", title: "Cookie policy | NYMO Rehabilitation", description: "The cookies the NYMO Rehabilitation website uses, why we use them, and how to accept, refuse or change your analytics choice at any time." });

// The list must match lib/core/behaviour.js. When an analytics tool is added there, list its cookies here first.
export default function CookiePolicy() {
  return (
    <UtilityPage path="/cookie-policy/" h1="Cookie policy" intro={intro}>
      <p className="legal-date">Last updated: 22 December 2026</p>
      <p>Cookies and similar storage are small pieces of information a website keeps on your device. This site uses your browser&rsquo;s own storage.</p>
      <h2>Essential</h2>
      <p>These are needed for the site to work, so they do not need your permission.</p>
      <ul><li><b>nymo-consent:</b> remembers your cookie choice so we do not ask again. It stays until you clear your browser&rsquo;s site data.</li></ul>
      <h2>Analytics</h2>
      <p>Only with your permission, we measure page visits, demo and quote requests, phone clicks and form errors to improve the site.</p>
      <ul><li><b>nymo-utm:</b> remembers which advert or campaign brought you here, so we can record it if you send a request. It is deleted when you close the tab.</li></ul>
      <p>We do not use an outside analytics service at the moment. If we add one, we will list its cookies here, and it will only run if you accept analytics.</p>
      <h2>Change your choice</h2>
      <p>You can change your mind at any time, here or with &ldquo;Cookie settings&rdquo; at the bottom of every page.</p>
      <p><button type="button" className="btn btn-outline" data-cookie-settings="">Change cookie settings</button></p>
      <p>Our <A href="/privacy-policy/">privacy policy</A> explains how we use personal information.</p>
    </UtilityPage>
  );
}
