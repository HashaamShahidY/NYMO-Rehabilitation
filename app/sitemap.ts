// Fixed files: the same for every visitor (also needed by the WordPress static export)
export const dynamic = "force-static";

import type { MetadataRoute } from "next";
import { ALL_PAGES, SITE } from "@/lib/site/content";

// /thank-you/ is deliberately left out (brief: noindex).
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return ALL_PAGES.map(([path]) => ({ url: SITE.origin + path, lastModified }));
}
