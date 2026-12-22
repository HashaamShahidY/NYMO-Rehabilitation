import { Tbc, UtilityPage } from "@/components/core/UtilityPage";
import { SITE } from "@/lib/site/content";
import { pageMeta } from "@/lib/site/meta";

const intro = "We want everyone to be able to use this website.";
export const metadata = pageMeta({ path: "/accessibility/", title: "Accessibility | NYMO Rehabilitation", description: "The accessibility standard the NYMO Rehabilitation website works to, WCAG 2.2 AA, and how to tell us about a problem you find." });

export default function Accessibility() {
  return (
    <UtilityPage path="/accessibility/" h1="Accessibility statement" intro={intro}>
      <h2>Our standard</h2>
      <p>This website is built to meet WCAG 2.2 level AA. You can use it with a keyboard alone, every form field has a label, focus is always visible, overdue dates in our example screens are shown with words and an icon, not colour alone, and animation stops if your device asks for reduced motion.</p>
      <h2>Tell us about a problem</h2>
      <p>If something does not work for you, call <a href={`tel:${SITE.tel}`}>{SITE.phone}</a> and we will help.</p>
      <Tbc what="The dated compliance statement" />
    </UtilityPage>
  );
}
