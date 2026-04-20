import { defineField, defineType } from 'sanity';

// Mapeo de categorías a regiones GEO (para SEO geolocalizado)
const GEO_MAP: Record<string, { region: string; placename: string }> = {
  UFC:        { region: 'US-NV', placename: 'Las Vegas, Nevada' },
  PFL:        { region: 'US-NY', placename: 'Nueva York, USA' },
  'MMA Local':{ region: 'ES',    placename: 'España' },
};

export default defineType({
  name: 'noticia',
  title: 'Noticia',
  type: 'document',
  groups: [
    { name: 'contenido',   title: '📝 Contenido',     default: true },
    { name: 'multimedia',  title: '🖼 Multimedia'               },
    { name: 'clasificacion', title: '🏷 Clasificación'          },
    {
      name: 'seoTecnico',
      title: '⚙️ SEO Técnico',
      // Oculto para editores normales – solo visible en modo avanzado
      hidden: ({ currentUser }) =>
        !currentUser?.roles?.some((r) =>
          ['administrator', 'editor'].includes(r.name)
        ),
    },
  ],

  fields: [
    // ─── CONTENIDO ───────────────────────────────────────────
    defineField({
      name: 'titulo',
      title: 'Título',
      type: 'string',
      group: 'contenido',
      validation: (Rule) => Rule.required().min(10).max(120),
    }),

    defineField({
      name: 'slug',
      title: 'Slug (URL)',
      type: 'slug',
      group: 'contenido',
      options: {
        source: 'titulo',
        maxLength: 96,
        slugify: (input: string) =>
          input
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')   // quitar tildes
            .replace(/[^a-z0-9\s-]/g, '')
            .trim()
            .replace(/\s+/g, '-'),
      },
      validation: (Rule) => Rule.required(),
    }),

    defineField({
      name: 'extracto',
      title: 'Extracto (Resumen)',
      type: 'text',
      rows: 3,
      group: 'contenido',
      description: 'Resumen de la noticia (se usará como meta-description si no hay valor SEO)',
      validation: (Rule) => Rule.max(200),
    }),

    defineField({
      name: 'cuerpo',
      title: 'Cuerpo de la Noticia',
      type: 'array',
      group: 'contenido',
      of: [
        {
          type: 'block',
          styles: [
            { title: 'Normal',     value: 'normal' },
            { title: 'H2',         value: 'h2' },
            { title: 'H3',         value: 'h3' },
            { title: 'Cita',       value: 'blockquote' },
          ],
          marks: {
            decorators: [
              { title: 'Negrita',   value: 'strong' },
              { title: 'Cursiva',   value: 'em' },
              { title: 'Código',    value: 'code' },
            ],
            annotations: [
              {
                name: 'link',
                type: 'object',
                title: 'Enlace',
                fields: [
                  { name: 'href', type: 'url', title: 'URL' },
                  { name: 'blank', type: 'boolean', title: 'Abrir en pestaña nueva' },
                ],
              },
            ],
          },
        },
        // Bloque de imagen inline dentro del cuerpo
        {
          type: 'image',
          options: { hotspot: true },
          fields: [
            { name: 'alt',     type: 'string', title: 'Texto alternativo', validation: (Rule) => Rule.required() },
            { name: 'caption', type: 'string', title: 'Pie de foto' },
          ],
        },
      ],
      validation: (Rule) => Rule.required(),
    }),

    defineField({
      name: 'fechaPublicacion',
      title: 'Fecha de Publicación',
      type: 'datetime',
      group: 'contenido',
      options: { dateFormat: 'DD/MM/YYYY', timeFormat: 'HH:mm' },
      initialValue: () => new Date().toISOString(),
      validation: (Rule) => Rule.required(),
    }),

    defineField({
      name: 'autor',
      title: 'Autor',
      type: 'string',
      group: 'contenido',
      initialValue: 'Redacción UFC News',
    }),

    // ─── MULTIMEDIA ───────────────────────────────────────────
    defineField({
      name: 'imagenPrincipal',
      title: 'Imagen Principal',
      type: 'image',
      group: 'multimedia',
      options: {
        hotspot: true,   // Crop inteligente para distintos formatos
        accept: 'image/jpeg,image/png,image/webp',
      },
      fields: [
        {
          name: 'alt',
          type: 'string',
          title: 'Texto alternativo (obligatorio para SEO)',
          validation: (Rule) => Rule.required().error('El alt text es obligatorio para el posicionamiento en Google Imágenes'),
        },
        {
          name: 'caption',
          type: 'string',
          title: 'Pie de foto / Crédito fotográfico',
        },
      ],
      validation: (Rule) => Rule.required(),
    }),

    // ─── CLASIFICACIÓN ────────────────────────────────────────
    defineField({
      name: 'categoria',
      title: 'Categoría',
      type: 'string',
      group: 'clasificacion',
      options: {
        list: [
          { title: '🏆 UFC',       value: 'UFC' },
          { title: '🥊 PFL',       value: 'PFL' },
          { title: '🌍 MMA Local', value: 'MMA Local' },
        ],
        layout: 'radio',
      },
      validation: (Rule) => Rule.required(),
    }),

    defineField({
      name: 'localizacion',
      title: 'Localización / Etiqueta GEO',
      type: 'object',
      group: 'clasificacion',
      description: 'Ciudad/País donde ocurre el evento. Se usa para posicionamiento geolocalizado en Google.',
      fields: [
        { name: 'ciudad',   type: 'string', title: 'Ciudad'     },
        { name: 'pais',     type: 'string', title: 'País'       },
        { name: 'region',   type: 'string', title: 'Región ISO (ej: ES-MA, US-NV)' },
        { name: 'lat',      type: 'number', title: 'Latitud'    },
        { name: 'lng',      type: 'number', title: 'Longitud'   },
      ],
    }),

    defineField({
      name: 'tags',
      title: 'Etiquetas',
      type: 'array',
      group: 'clasificacion',
      of: [{ type: 'string' }],
      options: { layout: 'tags' },
    }),

    defineField({
      name: 'destacada',
      title: 'Noticia destacada (portada)',
      type: 'boolean',
      group: 'clasificacion',
      initialValue: false,
    }),

    // ─── SEO TÉCNICO (oculto para editores) ──────────────────
    defineField({
      name: 'seoMetaTitle',
      title: 'Meta Title',
      type: 'string',
      group: 'seoTecnico',
      description: 'Si se deja vacío se usa el Título de la noticia. Máx. 60 caracteres.',
      validation: (Rule) => Rule.max(60).warning('El meta title no debe superar los 60 caracteres'),
    }),

    defineField({
      name: 'seoMetaDescription',
      title: 'Meta Description',
      type: 'text',
      rows: 2,
      group: 'seoTecnico',
      description: 'Si se deja vacío se usa el Extracto. Máx. 160 caracteres.',
      validation: (Rule) => Rule.max(160).warning('La meta description no debe superar los 160 caracteres'),
    }),

    defineField({
      name: 'seoKeywords',
      title: 'Keywords',
      type: 'array',
      group: 'seoTecnico',
      of: [{ type: 'string' }],
      options: { layout: 'tags' },
      description: 'Palabras clave adicionales. Se combinan automáticamente con los tags.',
    }),

    defineField({
      name: 'seoCanonical',
      title: 'URL Canónica',
      type: 'url',
      group: 'seoTecnico',
      description: 'Solo si esta noticia está duplicada en otra URL. Normalmente déjalo vacío.',
    }),
  ],

  // Vista previa en el Studio
  preview: {
    select: {
      titulo:    'titulo',
      categoria: 'categoria',
      media:     'imagenPrincipal',
      fecha:     'fechaPublicacion',
    },
    prepare({ titulo, categoria, media, fecha }) {
      const geo = categoria ? GEO_MAP[categoria] : null;
      const date = fecha ? new Date(fecha).toLocaleDateString('es-ES') : '';
      return {
        title:    titulo,
        subtitle: `${categoria ?? '—'} · ${geo?.placename ?? ''} · ${date}`,
        media,
      };
    },
  },

  // Orden por defecto en el Studio
  orderings: [
    {
      title: 'Más recientes',
      name:  'fechaDesc',
      by:    [{ field: 'fechaPublicacion', direction: 'desc' }],
    },
    {
      title: 'Destacadas primero',
      name:  'destacadasPrimero',
      by:    [{ field: 'destacada', direction: 'desc' }, { field: 'fechaPublicacion', direction: 'desc' }],
    },
  ],
});
