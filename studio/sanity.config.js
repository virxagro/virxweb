import {defineConfig, definePlugin} from 'sanity';
import {structureTool} from 'sanity/structure';
import {schemaTypes} from './schema.js';
import ArticlePreview from './ArticlePreview.jsx';
import MarketingLinks from './MarketingLinks.jsx';

const marketing = definePlugin({
  name: 'virx-marketing',
  tools: [{name: 'marketing', title: 'Marketing', component: MarketingLinks}],
});

const seoPages = [
  ['Portada', 'virx-home-seo'],
  ['Blog', 'virx-blog-seo'],
];

export default defineConfig({
  name: 'virx',
  title: 'VIRX Editorial',
  projectId: process.env.SANITY_STUDIO_PROJECT_ID,
  dataset: process.env.SANITY_STUDIO_DATASET || 'production',
  schema: {types: schemaTypes},
  plugins: [structureTool({
    structure: (S) => S.list().title('Contenido de VIRX').items([
      S.documentTypeListItem('article').title('Artículos'),
      ...(process.env.SANITY_STUDIO_SCHEDULE_ENABLED === 'true' ? [
        S.listItem().id('scheduled').title('Calendario editorial')
          .child(S.documentList().title('Borradores programados').schemaType('article')
            .apiVersion('2025-02-19')
            .filter('_type == "article" && defined(publishScheduledAt)')
            .defaultOrdering([{field: 'publishScheduledAt', direction: 'asc'}])),
      ] : []),
      S.documentTypeListItem('articleCategory').title('Categorías'),
      S.divider(),
      ...seoPages.map(([title, id]) => S.listItem().title('SEO · ' + title).id(id)
        .child(S.document().schemaType('pageSeo').documentId(id).title(title))),
    ]),
    defaultDocumentNode: (S, {schemaType}) => schemaType === 'article'
      ? S.document().views([S.view.form(), S.view.component(ArticlePreview).title('Vista previa')])
      : S.document().views([S.view.form()]),
  }), marketing()],
});
