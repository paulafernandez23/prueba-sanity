import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { visionTool } from '@sanity/vision';
import { schemaTypes } from './sanity/schemas';

export default defineConfig({
  name: 'ufc-news-studio',
  title: '🥊 UFC News Studio',

  projectId: 'ba8vfp86',
  dataset: 'production',

  basePath: '/studio',     // El studio vive en /studio dentro de la web

  plugins: [
    structureTool({
      structure: (S) =>
        S.list()
          .title('UFC News CMS')
          .items([
            S.listItem()
              .title('📰 Todas las noticias')
              .child(
                S.documentList()
                  .title('Noticias')
                  .filter('_type == "noticia"')
                  .defaultOrdering([{ field: 'fechaPublicacion', direction: 'desc' }])
              ),
            S.listItem()
              .title('🔥 Destacadas')
              .child(
                S.documentList()
                  .title('Noticias destacadas')
                  .filter('_type == "noticia" && destacada == true')
              ),
            S.divider(),
            S.listItem()
              .title('🏆 UFC')
              .child(
                S.documentList()
                  .title('Noticias UFC')
                  .filter('_type == "noticia" && categoria == "UFC"')
              ),
            S.listItem()
              .title('🥊 PFL')
              .child(
                S.documentList()
                  .title('Noticias PFL')
                  .filter('_type == "noticia" && categoria == "PFL"')
              ),
            S.listItem()
              .title('🌍 MMA Local')
              .child(
                S.documentList()
                  .title('MMA Local')
                  .filter('_type == "noticia" && categoria == "MMA Local"')
              ),
          ]),
    }),
    visionTool(),
  ],

  schema: {
    types: schemaTypes,
  },
});
