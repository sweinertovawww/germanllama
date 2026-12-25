import { useEffect } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { SITE_LANGS } from "@/redesign/ui";
import type { Lang } from "@/i18n/translations";

interface SEOHeadProps {
  title: string;
  description: string;
  canonical?: string;
  jsonLd?: object;
  /** Keeps the page out of search results (404). */
  noindex?: boolean;
}

const BASE_URL = "https://www.germanllama.com";

/** Czech is the default without a parameter, other languages use ?lang=. */
const pageUrl = (path: string, lang: Lang) => `${BASE_URL}${path}${lang === "cs" ? "" : `?lang=${lang}`}`;

const SEOHead = ({ title, description, canonical, jsonLd, noindex = false }: SEOHeadProps) => {
  const { lang } = useLanguage();

  useEffect(() => {
    document.title = title;

    const setMeta = (name: string, content: string, isProperty = false) => {
      const attr = isProperty ? "property" : "name";
      let el = document.querySelector(`meta[${attr}="${name}"]`) as HTMLMetaElement | null;
      if (!el) {
        el = document.createElement("meta");
        el.setAttribute(attr, name);
        document.head.appendChild(el);
      }
      el.content = content;
    };

    setMeta("description", description);
    setMeta("og:title", title, true);
    setMeta("og:description", description, true);
    setMeta("twitter:title", title);
    setMeta("twitter:description", description);

    // Canonical
    const canonicalUrl = canonical ? pageUrl(canonical, lang) : undefined;
    let link = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (canonicalUrl) {
      if (!link) {
        link = document.createElement("link");
        link.rel = "canonical";
        document.head.appendChild(link);
      }
      link.href = canonicalUrl;
    }

    document.querySelector('meta[name="robots"]')?.remove();
    if (noindex) setMeta("robots", "noindex");

    // Hreflang
    const hreflangData = noindex
      ? []
      : [
          ...SITE_LANGS.map(({ code }) => ({ hreflang: code as string, href: pageUrl(canonical || "/", code) })),
          { hreflang: "x-default", href: pageUrl(canonical || "/", "cs") },
        ];
    document.querySelectorAll('link[rel="alternate"][hreflang]').forEach(el => el.remove());
    hreflangData.forEach(({ hreflang, href }) => {
      const el = document.createElement("link");
      el.rel = "alternate";
      el.setAttribute("hreflang", hreflang);
      el.href = href;
      document.head.appendChild(el);
    });

    // JSON-LD
    const existingScript = document.querySelector('script[data-seo-jsonld]');
    if (existingScript) existingScript.remove();
    if (jsonLd) {
      const script = document.createElement("script");
      script.type = "application/ld+json";
      script.setAttribute("data-seo-jsonld", "true");
      script.textContent = JSON.stringify(jsonLd);
      document.head.appendChild(script);
    }

    return () => {
      const s = document.querySelector('script[data-seo-jsonld]');
      if (s) s.remove();
      document.querySelectorAll('link[rel="alternate"][hreflang]').forEach(el => el.remove());
    };
  }, [title, description, canonical, jsonLd, noindex, lang]);

  return null;
};

export default SEOHead;
