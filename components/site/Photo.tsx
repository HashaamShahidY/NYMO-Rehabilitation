// Real-life photos (Unsplash licence, credits in public/images/CREDITS.md).
// Each photo ships as AVIF and WebP at 480, 800 and 1200px wide (16:9), so the browser takes
// the smallest file that fills the slot (brief: "Use WebP or AVIF images at the right size").
export type PhotoRef = [name: string, alt: string];

const WIDTHS = [480, 800, 1200];
// In the WordPress theme build the photos are served straight from the theme folder
const BASE = process.env.NEXT_PUBLIC_ASSET_BASE ?? "";
const set = (name: string, ext: string) => WIDTHS.map((w) => `${BASE}/images/${name}-${w}.${ext} ${w}w`).join(", ");

export function Photo({ src: [name, alt], sizes, priority = false, className }: {
  src: PhotoRef; sizes: string; priority?: boolean; className?: string;
}) {
  return (
    <picture className={className}>
      <source type="image/avif" srcSet={set(name, "avif")} sizes={sizes} />
      <source type="image/webp" srcSet={set(name, "webp")} sizes={sizes} />
      {/* eslint-disable-next-line @next/next/no-img-element -- static export-friendly <picture> */}
      <img src={`${BASE}/images/${name}-800.webp`} alt={alt} width={1200} height={675} decoding="async"
        loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : undefined} />
    </picture>
  );
}

/** Framed photo for the dark product-page heroes: soft navy grade, glass rim, subtle 3D tilt */
export function HeroPhoto({ src }: { src: PhotoRef }) {
  return (
    <figure className="ph-frame">
      <Photo src={src} priority sizes="(max-width: 560px) 92vw, (max-width: 1180px) 80vw, 480px" />
    </figure>
  );
}
