import Link from "next/link";
import type { AnchorHTMLAttributes } from "react";

/**
 * Site link. Internal pages use next/link (instant client-side navigation).
 * Demo links stay plain <a>: the attribution script adds ?intent&from&btn to the URL
 * on click, and the form reads it on load, so those need a normal page load.
 * Phone, mail, external and in-page links are plain <a> too.
 */
export function A({ href, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  const internal = href.startsWith("/") && !href.startsWith("//") && !href.startsWith("/book-a-demo/");
  if (internal) return <Link href={href} {...rest} />;
  return <a href={href} {...rest} />;
}
