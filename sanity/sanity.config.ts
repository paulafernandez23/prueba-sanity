import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { visionTool } from '@sanity/vision';
import { schemaTypes } from './schemas';

export default defineConfig({
  name: 'ufc-news-studio',
  title: '🥊 UFC News Studio',

  projectId: 'ba8vfp86',
  dataset: 'production',

  plugins: [
    structureTool({
      structure: (S) =>
        S.list()
          .title('UFC News CMS')
          .items([
            S.listItem()
              .title('📰 Noticias')
              .icon(() => '📰')
              .child(
                S.documentList()
                  .title('Todas las noticias')
                  .filter('_type == "noticia"')
                  .defaultOrdering([
                    { field: 'fechaPublicacion', direction: 'desc' },
                  ])
              ),
            S.listItem()
              .title('🔥 Destacadas')
              .icon(() => '🔥')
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
    visionTool(),  // Permite ejecutar queries GROQ directamente en el Studio
  ],

  schema: {
    types: schemaTypes,
  },
});
