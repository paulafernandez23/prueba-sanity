// ============================================================
//  Tipos TypeScript — UFC News + Sanity Schema `noticia`
// ============================================================

export interface SanityImage {
  _type: 'image';
  asset: { _ref: string; _type: 'reference' };
  hotspot?: { x: number; y: number; height: number; width: number };
  crop?: { top: number; bottom: number; left: number; right: number };
  alt?: string;
  caption?: string;
}

export interface Localizacion {
  ciudad?: string;
  pais?: string;
  region?: string;   // ISO, ej: "ES-MA", "US-NV"
  lat?: number;
  lng?: number;
}

export interface Noticia {
  _id: string;
  _type: 'noticia';
  _updatedAt: string;
  titulo: string;
  slug: { current: string };
  extracto?: string;
  cuerpo?: PortableTextBlock[];
  fechaPublicacion: string;
  autor?: string;
  imagenPrincipal?: SanityImage;
  categoria?: 'UFC' | 'PFL' | 'MMA Local';
  localizacion?: Localizacion;
  tags?: string[];
  destacada?: boolean;
  // Campos SEO (opcionales — si vacíos se generan automáticamente)
  seoMetaTitle?: string;
  seoMetaDescription?: string;
  seoKeywords?: string[];
  seoCanonical?: string;
}

export interface PortableTextBlock {
  _type: string;
  _key: string;
  style?: string;
  children?: PortableTextSpan[];
  markDefs?: unknown[];
}

export interface PortableTextSpan {
  _type: string;
  _key: string;
  text: string;
  marks?: string[];
}

// ─── Mapeo GEO por categoría ─────────────────────────────────
export const GEO_BY_CATEGORY: Record<
  string,
  { region: string; placename: string; position: string }
> = {
  UFC:         { region: 'US-NV', placename: 'Las Vegas, Nevada, USA', position: '36.1716;-115.1391' },
  PFL:         { region: 'US-NY', placename: 'Nueva York, USA',        position: '40.7128;-74.0060'  },
  'MMA Local': { region: 'ES',    placename: 'España',                  position: '40.4168;-3.7038'   },
};

// ─── GROQ Queries ───────────────────────────────────────────
// Fragmento reutilizable de campos comunes
const NOTICIA_BASE_FRAGMENT = `
  _id,
  _updatedAt,
  titulo,
  slug,
  extracto,
  fechaPublicacion,
  autor,
  categoria,
  destacada,
  tags,
  localizacion,
  imagenPrincipal { asset, hotspot, crop, alt, caption }
`;

// Campos SEO opcionales
const SEO_FRAGMENT = `
  seoMetaTitle,
  seoMetaDescription,
  seoKeywords,
  seoCanonical
`;

export const queries = {
  // Todas las noticias (listado) — sin cuerpo para performance
  allNoticias: `*[_type == "noticia"] | order(fechaPublicacion desc) {
    ${NOTICIA_BASE_FRAGMENT}
  }`,

  // Noticias destacadas (máx 3)
  destacadas: `*[_type == "noticia" && destacada == true] | order(fechaPublicacion desc)[0...3] {
    ${NOTICIA_BASE_FRAGMENT}
  }`,

  // Artículo completo por slug — incluye cuerpo y SEO
  noticiaBySlug: (slug: string) =>
    `*[_type == "noticia" && slug.current == "${slug}"][0] {
      ${NOTICIA_BASE_FRAGMENT},
      cuerpo,
      ${SEO_FRAGMENT}
    }`,

  // Noticias por categoría
  noticiasByCategoria: (cat: string) =>
    `*[_type == "noticia" && categoria == "${cat}"] | order(fechaPublicacion desc) {
      ${NOTICIA_BASE_FRAGMENT}
    }`,

  // Total de noticias (para estadísticas/test de conexión)
  count: `count(*[_type == "noticia"])`,
};
