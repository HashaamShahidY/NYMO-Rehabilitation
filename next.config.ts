import type { NextConfig } from "next";

// WordPress theme build (npm run build:wp): a static export whose scripts, styles and fonts load
// from the theme folder. The theme sends the security headers itself (wordpress/theme/functions.php).
const WP = process.env.NYMO_WP === "1";
export const WP_THEME_PATH = "/wp-content/themes/nymo-rehabilitation";

const nextConfig: NextConfig = {
  // Keep the URLs the brief and sitemap use: /pricing/, /book-a-demo/ ...
  trailingSlash: true,
  poweredByHeader: false,
  // The form's API routes are named route.api.ts: a static export cannot have them, so the
  // WordPress build does not see them (the theme answers the same requests in PHP).
  pageExtensions: WP ? ["tsx", "ts"] : ["api.ts", "tsx", "ts"],
  ...(WP ? { output: "export" as const, assetPrefix: WP_THEME_PATH, distDir: ".next-wp" } : {}),
  async headers() {
    if (WP) return [];
    return [
      {
        // Baseline security headers (QA): no framing, no MIME sniffing, no full referrers
        // to other sites, no camera/microphone/location access. Vercel adds HSTS itself.
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()" },
        ],
      },
      {
        // Photos and logos keep their file names, so let browsers reuse them for a week, not for good
        source: "/:dir(images|integrations)/:file*",
        headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=86400" }],
      },
      {
        // Staging copies on *.vercel.app must not compete with the real domain in search
        source: "/:path*",
        has: [{ type: "host", value: "(?<sub>.*)\\.vercel\\.app" }],
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
    ];
  },
};

export default nextConfig;
