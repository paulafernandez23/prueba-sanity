import React from 'react';
import { Helmet } from 'react-helmet-async';
import type { SeoMeta } from '../lib/seoUtils';

interface SeoHeadProps {
  meta: Partial<SeoMeta>;
}

/**
 * Componente que inyecta dinámicamente TODOS los meta tags SEO:
 * - <title> y meta description
 * - Open Graph (Facebook, LinkedIn, WhatsApp)
 * - Twitter Cards
 * - Geo tags (geo.region, geo.placename, geo.position)
 * - Article metadata (published_time, section, author)
 * - JSON-LD (pasado como children si se necesita)
 */
const SeoHead: React.FC<SeoHeadProps> = ({ meta }) => {
  const {
    title, description, canonical,
    ogTitle, ogDescription, ogImage, ogType,
    twitterCard, twitterTitle, twitterDesc, twitterImage,
    geoRegion, geoPlacename, geoPosition,
    keywords, articleSection, publishedTime, modifiedTime, author,
  } = meta;

  const twitterSite = import.meta.env.VITE_TWITTER_HANDLE || '@UFCNewsES';

  return (
    <Helmet prioritizeSeoTags>
      {/* ── Básicos ─────────────────────────────────────── */}
      {title        && <title>{title}</title>}
      {description  && <meta name="description"  content={description} />}
      {keywords     && <meta name="keywords"      content={keywords} />}
      {canonical    && <link rel="canonical"      href={canonical} />}
      <meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large" />

      {/* ── Open Graph ──────────────────────────────────── */}
      {ogType       && <meta property="og:type"         content={ogType} />}
      {ogTitle      && <meta property="og:title"        content={ogTitle} />}
      {ogDescription&& <meta property="og:description"  content={ogDescription} />}
      {ogImage      && <meta property="og:image"        content={ogImage} />}
      {ogImage      && <meta property="og:image:width"  content="1200" />}
      {ogImage      && <meta property="og:image:height" content="630" />}
      {canonical    && <meta property="og:url"          content={canonical} />}
                       <meta property="og:site_name"    content="UFC News" />
                       <meta property="og:locale"       content="es_ES" />

      {/* ── Twitter Cards ───────────────────────────────── */}
      {twitterCard  && <meta name="twitter:card"        content={twitterCard} />}
                       <meta name="twitter:site"        content={twitterSite} />
      {twitterTitle && <meta name="twitter:title"       content={twitterTitle} />}
      {twitterDesc  && <meta name="twitter:description" content={twitterDesc} />}
      {twitterImage && <meta name="twitter:image"       content={twitterImage} />}

      {/* ── GEO Tags (Google News & búsqueda local) ─────── */}
      {geoRegion    && <meta name="geo.region"    content={geoRegion} />}
      {geoPlacename && <meta name="geo.placename" content={geoPlacename} />}
      {geoPosition  && <meta name="geo.position"  content={geoPosition} />}
      {geoPosition  && <meta name="ICBM"          content={geoPosition.replace(';', ', ')} />}

      {/* ── Article metadata ────────────────────────────── */}
      {publishedTime  && <meta property="article:published_time"  content={publishedTime} />}
      {modifiedTime   && <meta property="article:modified_time"   content={modifiedTime} />}
      {articleSection && <meta property="article:section"         content={articleSection} />}
      {author         && <meta property="article:author"          content={author} />}

      {/* ── Google News ─────────────────────────────────── */}
      <meta name="news_keywords" content={keywords || ''} />
    </Helmet>
  );
};

export default SeoHead;
