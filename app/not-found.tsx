import { A } from "@/components/core/A";
import { Icon } from "@/components/core/Icon";
import { CompactHero, Page, Related } from "@/components/core/Sections";

export const metadata = { title: { absolute: "Page not found | NYMO Rehabilitation" }, description: "Page not found", robots: { index: false, follow: false } };

export default function NotFound() {
  return (
    <Page path="/404/">
      <CompactHero h1="We cannot find that page" lead="It may have moved. Try one of these instead." crumbs={false} net>
        <div className="btn-row"><A className="btn btn-primary" href="/">Homepage<Icon name="arrow" /></A><a className="btn btn-ghost" href="/book-a-demo/">Book a Demo</a></div>
      </CompactHero>
      <Related slugs={["/rehabilitation-case-management-software/", "/independent-case-manager-software/", "/insurer-solicitor-portals/"]} />
    </Page>
  );
}
