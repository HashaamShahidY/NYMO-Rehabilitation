// Builds the WordPress theme: npm run build:wp  ->  dist/nymo-rehabilitation-theme.zip
//
// 1. Static export of the site, with scripts, styles, fonts and photos loading from the theme
//    folder and Book a Demo posting to the theme's endpoint.
// 2. Sorts the export into the theme layout (see wordpress/theme/functions.php):
//      pages/   *.html, *.txt (page data), robots.txt, sitemap.xml
//      _next/   scripts, styles, fonts
//      images/, *.svg, *.png, *.jpg  photos and icons
// 3. Adds the theme's PHP files, style.css and screenshot, and zips the lot.
// No extra packages: the zip is written with Node's own zlib.
//
// Pass the live address so links, the sitemap and the page data all use it:
//   npm run build:wp -- --origin=https://www.example.co.uk
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative, sep } from "node:path";
import { deflateRawSync } from "node:zlib";

const SLUG = "nymo-rehabilitation";
const ROOT = process.cwd();
const OUT = join(ROOT, ".next-wp"); // with output: "export" and a distDir, Next 16 exports into distDir
const DIST = join(ROOT, "dist");
const THEME = join(DIST, SLUG);
const SRC = join(ROOT, "wordpress", "theme");

const arg = process.argv.find((a) => a.startsWith("--origin="));
const ORIGIN = (arg ? arg.slice(9) : "https://nymorehabilitation.co.uk").replace(/\/+$/, "");
if (!/^https?:\/\/[a-z0-9.-]+(:\d+)?$/i.test(ORIGIN)) { console.error(`Bad --origin: ${ORIGIN}`); process.exit(1); }

// 1. export
rmSync(OUT, { recursive: true, force: true });
const env = {
  ...process.env,
  NYMO_WP: "1",
  NEXT_PUBLIC_SITE_ORIGIN: ORIGIN,
  NEXT_PUBLIC_ASSET_BASE: `/wp-content/themes/${SLUG}`,
  NEXT_PUBLIC_FORM_ENDPOINT: "/wp-json/nymo/v1/enquiry",
  NEXT_PUBLIC_VERIFY_BASE: "/wp-json/nymo/v1/verify/",
};
const r = spawnSync("npx next build", { stdio: "inherit", env, shell: true });
if (r.status !== 0) process.exit(r.status ?? 1);

// 2. sort into the theme layout
rmSync(DIST, { recursive: true, force: true });
mkdirSync(THEME, { recursive: true });
const walk = (dir) => readdirSync(dir).flatMap((n) => {
  const p = join(dir, n);
  return statSync(p).isDirectory() ? walk(p) : [p];
});
const copy = (from, to) => { mkdirSync(dirname(to), { recursive: true }); cpSync(from, to); };
let pages = 0;
for (const file of walk(OUT)) {
  const rel = relative(OUT, file).split(sep).join("/");
  if (rel.startsWith("_next/")) copy(file, join(THEME, rel));
  else if (/\.(html|txt|xml)$/.test(rel)) { copy(file, join(THEME, "pages", rel)); if (rel.endsWith(".html")) pages++; }
  else copy(file, join(THEME, rel)); // photos and icons
}
for (const n of ["style.css", "functions.php", "verify.php", "index.php", "readme.txt", "screenshot.jpg"]) {
  if (existsSync(join(SRC, n))) copy(join(SRC, n), join(THEME, n));
}
// The theme swaps this address for the WordPress site's own where it safely can
const fn = join(THEME, "functions.php");
// The sales sheet webhook is a secret: it comes from the environment or .env.webhook.local (not in git)
const secret = join(ROOT, ".env.webhook.local");
const HOOK = (process.env.NYMO_ENQUIRY_URL ?? (existsSync(secret) ? /^NYMO_ENQUIRY_URL=(\S+)/m.exec(readFileSync(secret, "utf8"))?.[1] : "")) || "";
if (HOOK && !/^https:\/\/[\w.\-/]+$/.test(HOOK)) { console.error("NYMO_ENQUIRY_URL is not a plain https address"); process.exit(1); }
writeFileSync(fn, readFileSync(fn, "utf8").replace("__NYMO_BUILD_ORIGIN__", ORIGIN).replace("__NYMO_WEBHOOK__", HOOK));
console.log(HOOK ? "Sales sheet webhook: included" : "Sales sheet webhook: NOT set (enquiries are emailed and saved only)");
copy(join(SRC, "pages.htaccess"), join(THEME, "pages", ".htaccess"));
if (!existsSync(join(THEME, "pages", "index.html")) || !existsSync(join(THEME, "pages", "404.html"))) {
  console.error("Export is missing index.html or 404.html");
  process.exit(1);
}

// 3. zip (folder at the top level, as WordPress expects)
const CRC = new Uint32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc32 = (buf) => { let c = 0xffffffff; for (const b of buf) c = CRC[(c ^ b) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const local = [], central = [];
let offset = 0;
const files = walk(THEME).sort();
for (const file of files) {
  const name = Buffer.from(`${SLUG}/${relative(THEME, file).split(sep).join("/")}`);
  const data = readFileSync(file);
  const packed = /\.(png|jpe?g|webp|avif|woff2?)$/i.test(file) ? data : deflateRawSync(data, { level: 9 });
  const method = packed === data ? 0 : 8;
  const crc = crc32(data);
  const head = Buffer.alloc(30);
  head.writeUInt32LE(0x04034b50, 0); head.writeUInt16LE(20, 4); head.writeUInt16LE(0x0800, 6); head.writeUInt16LE(method, 8);
  head.writeUInt16LE(0, 10); head.writeUInt16LE(0x5a21, 12); // fixed date: 2025-01-01
  head.writeUInt32LE(crc, 14); head.writeUInt32LE(packed.length, 18); head.writeUInt32LE(data.length, 22);
  head.writeUInt16LE(name.length, 26); head.writeUInt16LE(0, 28);
  local.push(head, name, packed);
  const cen = Buffer.alloc(46);
  cen.writeUInt32LE(0x02014b50, 0); cen.writeUInt16LE(20, 4); cen.writeUInt16LE(20, 6); cen.writeUInt16LE(0x0800, 8); cen.writeUInt16LE(method, 10);
  cen.writeUInt16LE(0, 12); cen.writeUInt16LE(0x5a21, 14); cen.writeUInt32LE(crc, 16); cen.writeUInt32LE(packed.length, 20); cen.writeUInt32LE(data.length, 24);
  cen.writeUInt16LE(name.length, 28); cen.writeUInt32LE(offset, 42);
  central.push(cen, name);
  offset += 30 + name.length + packed.length;
}
const cenSize = central.reduce((s, b) => s + b.length, 0);
const end = Buffer.alloc(22);
end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(files.length, 8); end.writeUInt16LE(files.length, 10);
end.writeUInt32LE(cenSize, 12); end.writeUInt32LE(offset, 16);
const zip = join(DIST, `${SLUG}-theme.zip`);
writeFileSync(zip, Buffer.concat([...local, ...central, end]));
console.log(`\nTheme for ${ORIGIN}: ${pages} pages, ${files.length} files -> ${relative(ROOT, zip)} (${(statSync(zip).size / 1048576).toFixed(1)} MB)`);
