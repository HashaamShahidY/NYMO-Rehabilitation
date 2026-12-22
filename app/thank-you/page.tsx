import { A } from "@/components/core/A";
import { Icon } from "@/components/core/Icon";
import { UtilityPage } from "@/components/core/UtilityPage";
import { SITE } from "@/lib/site/content";
import { pageMeta } from "@/lib/site/meta";

const intro = "A member of our UK team will call you to arrange a time.";
// Brief: the thank-you page is not indexed (and is left out of the sitemap).
export const metadata = pageMeta({ path: "/thank-you/", title: "Thank you | NYMO Rehabilitation", description: intro, noindex: true });

export default function ThankYou() {
  return (
    <UtilityPage path="/thank-you/" h1="Thank you, we have your details" intro={intro} noindex>
      <h2>What happens next</h2>
      {/* Call-back timing to be confirmed by NYMO sales */}
      <p>We will call you on the number you gave us. If you would rather talk now, call <a href={`tel:${SITE.tel}`} data-loc="thank-you">{SITE.phone}</a>.</p>
      <p>{SITE.notice}</p>
      <p><A className="btn btn-primary" href="/">Back to the homepage<Icon name="arrow" /></A></p>
    </UtilityPage>
  );
}
