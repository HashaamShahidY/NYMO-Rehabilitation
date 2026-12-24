import type { Metadata, Viewport } from "next";
import { Atkinson_Hyperlegible_Next } from "next/font/google";
import type { ReactNode } from "react";
import { NymoBehaviour } from "@/components/core/NymoBehaviour";
import { SITE } from "@/lib/site/content";
// Order matters: site theme tokens, shared NYMO core, premium layer, then site-specific styles.
import "@/styles/site/theme.css";
import "@/styles/core/nymo-core.css";
import "@/styles/core/nymo-premium.css";
import "@/styles/site/site.css";

// Brief: Atkinson Hyperlegible Next. Self-hosted by Next at build time (no Google request from visitors).
const atkinson = Atkinson_Hyperlegible_Next({ subsets: ["latin"], display: "swap", variable: "--font-atkinson", adjustFontFallback: false });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.origin),
  title: SITE.name,
  description: SITE.strap,
  formatDetection: { telephone: false },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#17324D" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-GB" className={atkinson.variable} data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        {/* Mark JS as available before first paint so reveal/animation styles apply without a flash */}
        <script dangerouslySetInnerHTML={{ __html: 'document.documentElement.classList.add("js")' }} />
        {/* Without JavaScript: open every FAQ answer and list the workflow steps in full */}
        <noscript><style dangerouslySetInnerHTML={{ __html: ".faq-item .ans{grid-template-rows:1fr!important}.wf-all{display:block!important}" }} /></noscript>
      </head>
      <body>
        {children}
        <NymoBehaviour />
      </body>
    </html>
  );
}
