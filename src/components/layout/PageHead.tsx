import { Head } from "vite-react-ssg";
import { useLocation } from "react-router-dom";
import { useLanguage } from "../../i18n/LanguageProvider";
import { LANG_CODES, type LangCode } from "../../content";
import { stripLangPrefix, withLangPrefix } from "../../lib/paths";

// Public origin the site is served from. Combined with Vite's BASE_URL
// ("/maayashoda.com/") this gives absolute URLs for canonical/hreflang/OG
// tags, which link-preview bots and search engines require. If the site
// moves to a custom domain, change SITE_ORIGIN here and in
// scripts/generate-sitemap.mjs.
const SITE_ORIGIN = "https://greenthera.github.io";
const SITE_ROOT = SITE_ORIGIN + import.meta.env.BASE_URL.replace(/\/$/, "");

const OG_IMAGE = `${SITE_ROOT}/images/og-image.jpg`;
const OG_LOCALE: Record<LangCode, string> = { en: "en_IN", hi: "hi_IN", gu: "gu_IN" };

const MAX_DESCRIPTION = 160;

/** Search snippets cut off around 155–160 chars: trim on a word boundary. */
function clampDescription(text: string): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= MAX_DESCRIPTION) return clean;
  const cut = clean.slice(0, MAX_DESCRIPTION - 1);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:.\s]+$/, "")}…`;
}

function absoluteUrl(path: string): string {
  const withSlash = path.endsWith("/") ? path : `${path}/`;
  return SITE_ROOT + withSlash;
}

export function PageHead({
  title,
  description,
  noindex = false,
}: {
  title: string;
  /** Page-specific summary; falls back to the site-wide description. */
  description?: string;
  /** For thank-you and 404 pages: keep them out of search results. */
  noindex?: boolean;
}) {
  const { t, lang } = useLanguage();
  const { pathname } = useLocation();
  const { rest } = stripLangPrefix(pathname);

  const desc = clampDescription(description || t.footer.desc);
  const url = absoluteUrl(withLangPrefix(lang, rest));
  const siteName = t.home.title.split("|")[0].trim();

  return (
    <Head>
      <html lang={lang} />
      <title>{title}</title>
      <meta name="description" content={desc} />
      <meta name="robots" content={noindex ? "noindex, follow" : "index, follow, max-image-preview:large"} />
      <meta name="theme-color" content="#ea4885" />

      {noindex ? null : <link rel="canonical" href={url} />}
      {noindex
        ? null
        : LANG_CODES.map((code) => <link key={code} rel="alternate" hrefLang={code} href={absoluteUrl(withLangPrefix(code, rest))} />)}
      {noindex ? null : <link rel="alternate" hrefLang="x-default" href={absoluteUrl(rest)} />}

      <meta property="og:type" content="website" />
      <meta property="og:site_name" content={siteName} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={desc} />
      <meta property="og:url" content={url} />
      <meta property="og:locale" content={OG_LOCALE[lang]} />
      {LANG_CODES.filter((code) => code !== lang).map((code) => (
        <meta key={code} property="og:locale:alternate" content={OG_LOCALE[code]} />
      ))}
      <meta property="og:image" content={OG_IMAGE} />
      <meta property="og:image:secure_url" content={OG_IMAGE} />
      <meta property="og:image:type" content="image/jpeg" />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:alt" content={t.home.title} />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={desc} />
      <meta name="twitter:image" content={OG_IMAGE} />
      <meta name="twitter:image:alt" content={t.home.title} />
    </Head>
  );
}
