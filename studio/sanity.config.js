import {defineConfig} from 'sanity';
import {structureTool} from 'sanity/structure';
import {schemaTypes} from './schema.js';
import ArticlePreview from './ArticlePreview.jsx';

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
      S.divider(),
      ...seoPages.map(([title, id]) => S.listItem().title('SEO · ' + title).id(id)
        .child(S.document().schemaType('pageSeo').documentId(id).title(title))),
    ]),
    defaultDocumentNode: (S, {schemaType}) => schemaType === 'article'
      ? S.document().views([S.view.form(), S.view.component(ArticlePreview).title('Vista previa')])
      : S.document().views([S.view.form()]),
  })],
});
