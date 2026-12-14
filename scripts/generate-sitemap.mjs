// Writes dist/sitemap.xml after the static build, listing every pre-rendered
// page with hreflang links between its en / hi / gu versions. Thank-you and
// 404 pages are left out (they are noindex). Keep SITE_ROOT in step with
// SITE_ORIGIN in src/components/layout/PageHead.tsx and `base` in
// vite.config.ts.
import { readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const SITE_ROOT = "https://greenthera.github.io/maayashoda.com";
const DIST = "dist";
const LANGS = ["en", "hi", "gu"];
const EXCLUDE = [/^\/404\/$/, /^\/thank-you\//];

function findPages(dir, prefix = "/") {
  const pages = [];
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) pages.push(...findPages(full, `${prefix}${name}/`));
    else if (name === "index.html") pages.push(prefix);
  }
  return pages;
}

const withLang = (lang, path) => (lang === "en" ? path : `/${lang}${path}`);

// Reduce every built page to its unprefixed (English-shaped) path.
const basePaths = new Set();
for (const page of findPages(DIST)) {
  const m = page.match(/^\/(hi|gu)(\/.*)$/);
  const rest = m ? m[2] : page;
  if (!EXCLUDE.some((re) => re.test(rest))) basePaths.add(rest);
}

const today = new Date().toISOString().slice(0, 10);
const urls = [...basePaths].sort().flatMap((rest) => {
  const alternates = [
    ...LANGS.map((l) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${SITE_ROOT}${withLang(l, rest)}"/>`),
    `    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE_ROOT}${rest}"/>`,
  ].join("\n");
  return LANGS.map(
    (l) => `  <url>\n    <loc>${SITE_ROOT}${withLang(l, rest)}</loc>\n    <lastmod>${today}</lastmod>\n${alternates}\n  </url>`,
  );
});

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join("\n")}
</urlset>
`;
writeFileSync(join(DIST, "sitemap.xml"), xml);
console.log(`sitemap.xml: ${urls.length} URLs`);
