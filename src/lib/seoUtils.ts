// ============================================================
//  Utilidades SEO — generación automática de meta tags
//  a partir de los datos de Sanity
// ============================================================
import type { Noticia } from './types';
import { GEO_BY_CATEGORY } from './types';
import { urlFor } from './sanityClient';

const SITE_NAME = 'UFC News';
const BASE_URL  = import.meta.env.VITE_SITE_URL || 'https://ufcnews.es';

export interface SeoMeta {
  title:           string;
  description:     string;
  canonical:       string;
  ogTitle:         string;
  ogDescription:   string;
  ogImage:         string;
  ogType:          string;
  twitterCard:     string;
  twitterTitle:    string;
  twitterDesc:     string;
  twitterImage:    string;
  geoRegion:       string;
  geoPlacename:    string;
  geoPosition:     string;
  keywords:        string;
  articleSection?: string;
  publishedTime?:  string;
  modifiedTime?:   string;
  author?:         string;
}

// Extrae texto plano del Portable Text (body) de Sanity
function extractPlainText(blocks: Noticia['cuerpo']): string {
  if (!blocks) return '';
  return blocks
    .filter((b) => b._type === 'block' && b.children)
    .flatMap((b) => b.children ?? [])
    .map((span) => span.text ?? '')
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// Trunca texto para meta-description (≤160 chars, corte en palabra)
function truncate(text: string, limit = 160): string {
  if (text.length <= limit) return text;
  return text.substring(0, text.lastIndexOf(' ', limit)) + '…';
}

/**
 * Genera todos los meta tags SEO necesarios para una noticia.
 * Si los campos SEO del documento están vacíos se autogenera
 * a partir del título, extracto y cuerpo.
 */
export function buildSeoMeta(noticia: Noticia): SeoMeta {
  const slug      = noticia.slug.current;
  const canonical = noticia.seoCanonical || `${BASE_URL}/noticia/${slug}`;

  // ── Title ────────────────────────────────────────────────
  const title = noticia.seoMetaTitle
    ? noticia.seoMetaTitle
    : `${noticia.titulo} | ${SITE_NAME}`;

  // ── Description ─────────────────────────────────────────
  const rawDesc = noticia.seoMetaDescription
    || noticia.extracto
    || truncate(extractPlainText(noticia.cuerpo), 160);
  const description = truncate(rawDesc, 160);

  // ── OG Image ─────────────────────────────────────────────
  const ogImage = noticia.imagenPrincipal
    ? urlFor(noticia.imagenPrincipal).width(1200).height(630).fit('crop').url()
    : `${BASE_URL}/og-default.jpg`;

  // ── Geo ─────────────────────────────────────────────────
  // Prioridad: localizacion del documento > mapeo por categoría
  const loc       = noticia.localizacion;
  const geoBycat  = noticia.categoria ? GEO_BY_CATEGORY[noticia.categoria] : null;

  const geoRegion   = loc?.region    || geoBycat?.region    || 'ES';
  const geoPlacename = loc?.ciudad
    ? `${loc.ciudad}${loc.pais ? `, ${loc.pais}` : ''}`
    : (geoBycat?.placename ?? '');
  const geoPosition = (loc?.lat && loc?.lng)
    ? `${loc.lat};${loc.lng}`
    : (geoBycat?.position ?? '');

  // ── Keywords ─────────────────────────────────────────────
  const keywords = [
    ...(noticia.tags         ?? []),
    ...(noticia.seoKeywords  ?? []),
    noticia.categoria        ?? '',
    'MMA', 'UFC', 'artes marciales mixtas',
    loc?.ciudad ?? '',
    loc?.pais   ?? '',
  ]
    .filter(Boolean)
    .join(', ');

  return {
    title,
    description,
    canonical,
    ogTitle:       noticia.seoMetaTitle || noticia.titulo,
    ogDescription: description,
    ogImage,
    ogType:        'article',
    twitterCard:   'summary_large_image',
    twitterTitle:  noticia.seoMetaTitle || noticia.titulo,
    twitterDesc:   description,
    twitterImage:  ogImage,
    geoRegion,
    geoPlacename,
    geoPosition,
    keywords,
    articleSection: noticia.categoria,
    publishedTime:  noticia.fechaPublicacion,
    modifiedTime:   noticia._updatedAt,
    author:         noticia.autor || 'Redacción UFC News',
  };
}

/** Meta tags para el listado principal */
export function buildListingSeoMeta(): Omit<
  SeoMeta,
  'articleSection' | 'publishedTime' | 'modifiedTime' | 'author'
> {
  return {
    title:        `${SITE_NAME} — Noticias MMA, UFC y PFL en español`,
    description:  'Las últimas noticias de MMA, UFC y PFL. Resultados, peleas, rankings y análisis del mundo de las artes marciales mixtas.',
    canonical:    BASE_URL,
    ogTitle:      `${SITE_NAME} — Noticias MMA, UFC y PFL`,
    ogDescription:'Toda la actualidad del mundo MMA en español.',
    ogImage:      `${BASE_URL}/og-default.jpg`,
    ogType:       'website',
    twitterCard:  'summary_large_image',
    twitterTitle: `${SITE_NAME} — MMA, UFC y PFL`,
    twitterDesc:  'Las últimas noticias de MMA en español.',
    twitterImage: `${BASE_URL}/og-default.jpg`,
    geoRegion:    'ES',
    geoPlacename: 'España',
    geoPosition:  '40.4168;-3.7038',
    keywords:     'MMA, UFC, PFL, artes marciales mixtas, noticias MMA',
  };
}
