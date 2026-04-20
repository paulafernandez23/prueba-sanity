// ============================================================
//  generador de JSON-LD NewsArticle (Schema.org)
//  https://schema.org/NewsArticle
// ============================================================
import type { Noticia } from './types';
import { GEO_BY_CATEGORY } from './types';
import { urlFor } from './sanityClient';

export interface NewsArticleJsonLd {
  '@context': 'https://schema.org';
  '@type': 'NewsArticle';
  headline: string;
  description?: string;
  image?: string[];
  datePublished: string;
  dateModified: string;
  author: { '@type': 'Person'; name: string }[];
  publisher: {
    '@type': 'Organization';
    name: string;
    logo: { '@type': 'ImageObject'; url: string };
  };
  url: string;
  mainEntityOfPage: { '@type': 'WebPage'; '@id': string };
  articleSection?: string;
  keywords?: string;
  // Geo info (propiedad no estándar pero aceptada por Google)
  contentLocation?: {
    '@type': 'Place';
    name: string;
    geo?: {
      '@type': 'GeoCoordinates';
      latitude: number;
      longitude: number;
    };
  };
}

/**
 * Genera un objeto JSON-LD válido para NewsArticle (Schema.org).
 * Se incluye como <script type="application/ld+json"> en el <head>.
 *
 * @param noticia  - Documento completo de Sanity
 * @param baseUrl  - URL base del sitio (sin trailing slash)
 */
export function buildNewsArticleJsonLd(
  noticia: Noticia,
  baseUrl: string = import.meta.env.VITE_SITE_URL || 'https://ufcnews.es'
): NewsArticleJsonLd {
  const slug       = noticia.slug.current;
  const canonical  = noticia.seoCanonical || `${baseUrl}/noticia/${slug}`;
  const geo        = noticia.categoria ? GEO_BY_CATEGORY[noticia.categoria] : null;
  const loc        = noticia.localizacion;

  // Combinar keywords: tags del documento + seoKeywords + categoría
  const allKeywords = [
    ...(noticia.tags          ?? []),
    ...(noticia.seoKeywords   ?? []),
    noticia.categoria ?? '',
    loc?.ciudad ?? '',
    loc?.pais   ?? '',
  ]
    .filter(Boolean)
    .join(', ');

  // Imagen para JSON-LD (formato 1200×630 idóneo para OG/Google News)
  const imageUrl = noticia.imagenPrincipal
    ? urlFor(noticia.imagenPrincipal).width(1200).height(630).fit('crop').url()
    : undefined;

  // Geolocalización: usa localizacion del documento, o bien el mapeo por categoría
  let contentLocation: NewsArticleJsonLd['contentLocation'] | undefined;
  if (loc?.ciudad || geo?.placename) {
    contentLocation = {
      '@type': 'Place',
      name: loc?.ciudad
        ? `${loc.ciudad}${loc.pais ? `, ${loc.pais}` : ''}`
        : (geo?.placename ?? ''),
    };
    if (loc?.lat && loc?.lng) {
      contentLocation.geo = {
        '@type': 'GeoCoordinates',
        latitude:  loc.lat,
        longitude: loc.lng,
      };
    }
  }

  return {
    '@context': 'https://schema.org',
    '@type':    'NewsArticle',
    headline:   noticia.titulo,
    description: noticia.seoMetaDescription || noticia.extracto,
    image:      imageUrl ? [imageUrl] : undefined,
    datePublished: noticia.fechaPublicacion,
    dateModified:  noticia._updatedAt,
    author: [
      { '@type': 'Person', name: noticia.autor || 'Redacción UFC News' },
    ],
    publisher: {
      '@type': 'Organization',
      name:    'UFC News',
      logo: {
        '@type': 'ImageObject',
        url:     `${baseUrl}/logo.png`,
      },
    },
    url: canonical,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id':   canonical,
    },
    articleSection:  noticia.categoria,
    keywords:        allKeywords || undefined,
    contentLocation,
  };
}
