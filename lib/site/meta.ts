import type { Metadata } from "next";

const OG_IMAGE = { url: "/og.jpg", width: 1200, height: 630, alt: "NYMO Rehabilitation: case management software for injury rehabilitation" };

/** Per-page metadata: title, description, canonical URL and Open Graph, or noindex. */
export function pageMeta({ path, title, description, noindex = false }: { path: string; title: string; description: string; noindex?: boolean }): Metadata {
  return {
    title: { absolute: title },
    description,
    alternates: noindex ? undefined : { canonical: path },
    robots: noindex ? { index: false, follow: false } : undefined,
    openGraph: { type: "website", title, description, url: path, locale: "en_GB", siteName: "NYMO Rehabilitation", images: [OG_IMAGE] },
    twitter: { card: "summary_large_image", title, description, images: [OG_IMAGE.url] },
  };
}
