#!/usr/bin/env node
// Copies the public brand files from the studio's private brand source into brand/.
// The source is the one place the files are made; never hand-edit the copies here, rerun this instead.
// SVG titles and accessible names are replaced with the public labels below.
// usage: node scripts/sync-brand.mjs <brand-source-folder>
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const src = process.argv[2];
if (!src) { console.error("usage: node scripts/sync-brand.mjs <brand-source-folder>"); process.exit(2); }
const out = join(dirname(fileURLToPath(import.meta.url)), "..", "brand");

// [source path, published path, public label for SVG title/aria-label]
const FILES = [
  ["logo/hero/mark.svg", "mark/mark.svg", "WWW SuperStudios mark"],
  ["logo/hero/mark-1024.png", "mark/mark-1024.png"],
  ["logo/hero/lockup-dark.svg", "lockup/lockup-dark.svg", "WWW SuperStudios lockup, dark"],
  ["logo/hero/lockup-dark-1800.png", "lockup/lockup-dark-1800.png"],
  ["logo/hero/tile-dark.svg", "tile/tile-dark.svg", "WWW SuperStudios tile, dark"],
  ["logo/hero/tile-dark-1024.png", "tile/tile-dark-1024.png"],
  ["logo/hero/avatar-1024.svg", "avatar/avatar-1024.svg", "WWW SuperStudios avatar"],
  ["logo/hero/avatar-1024.png", "avatar/avatar-1024.png"],
  ["logo/hero/avatar-1024-ring.png", "avatar/avatar-1024-ring.png"],
  ["logo/hero/hero-loop.svg", "motion/hero-loop.svg", "WWW SuperStudios mark, animated light sweep"],
  ["logo/hero/hero-loop.mp4", "motion/hero-loop.mp4"],
  ["banner/eclipse/github-readme-1280x320.png", "banners/banner-1280x320.png"],
  ["banner/eclipse/x-header-1500x500.png", "banners/banner-1500x500.png"],
  ["banner/eclipse/linkedin-company-1128x191.png", "banners/banner-1128x191.png"],
  ["banner/eclipse/linkedin-personal-1584x396.png", "banners/banner-1584x396.png"],
  ["banner/eclipse/youtube-2560x1440.png", "banners/banner-2560x1440.png"],
];

for (const [from, to, label] of FILES) {
  const dest = join(out, to);
  mkdirSync(dirname(dest), { recursive: true });
  if (label) {
    const svg = readFileSync(join(src, from), "utf8")
      .replace(/<title>[^<]*<\/title>/, `<title>${label}</title>`)
      .replace(/aria-label="[^"]*"/, `aria-label="${label}"`);
    writeFileSync(dest, svg);
  } else copyFileSync(join(src, from), dest);
  console.log(to);
}
