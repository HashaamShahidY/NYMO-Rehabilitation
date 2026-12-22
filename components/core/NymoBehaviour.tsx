"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
// Plain-JS behaviour shared by every NYMO site, plus this site's product screens.
import { initCore } from "@/lib/core/behaviour";
import { initSite } from "@/lib/site/behaviour";

/**
 * Runs the NYMO interaction layer (menus, drawer, reveals, globe, network, ticker,
 * steppers, demo screens, form) on every page view. On a route change the previous
 * run is aborted, which removes its listeners, observers and animation loops.
 */
export function NymoBehaviour() {
  const pathname = usePathname();
  useEffect(() => {
    const ctrl = new AbortController();
    // The page is fully rendered before this runs. An error in an effect would make React swap
    // the whole page for its error screen, so a fault in one enhancement is logged, not fatal.
    for (const init of [initCore, initSite]) {
      try { init(ctrl.signal); } catch (e) { console.error("NYMO behaviour:", e); }
    }
    return () => ctrl.abort();
  }, [pathname]);
  return null;
}
