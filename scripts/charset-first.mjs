// GitHub Pages serves HTML as plain `text/html` (no charset), so browsers
// rely on <meta charset>, which must sit within the first 1024 bytes.
// vite-react-ssg injects every per-page <Head> tag (title, description,
// OG, hreflang…) at the start of <head>, pushing charset several KB down;
// this moves it back to be the first thing in <head> on every built page.
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const CHARSET = /\s*<meta charset="UTF-8">/i;
let fixed = 0;

function walk(dir) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) walk(full);
    else if (name.endsWith(".html")) {
      const html = readFileSync(full, "utf8");
      if (!CHARSET.test(html)) continue;
      const out = html.replace(CHARSET, "").replace(/<head([^>]*)>/i, '<head$1>\n    <meta charset="UTF-8">');
      writeFileSync(full, out);
      fixed++;
    }
  }
}

walk("dist");
console.log(`charset-first: ${fixed} HTML files`);
