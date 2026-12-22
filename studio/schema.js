import {defineArrayMember, defineField, defineType} from 'sanity';

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const link = defineArrayMember({
  name: 'link',
  type: 'object',
  title: 'Enlace',
  fields: [defineField({
    name: 'href', title: 'Destino', type: 'string',
    description: 'Usá una URL HTTPS o una ruta interna como /blog/mi-articulo.',
    validation: (rule) => rule.required().regex(/^(https:\/\/|\/(?![\\/])|#)/),
  })],
});

const article = defineType({
  name: 'article',
  title: 'Artículo',
  type: 'document',
  groups: [{name: 'article', title: 'Artículo', default: true}, {name: 'seo', title: 'SEO'}, {name: 'publication', title: 'Publicación'}],
  fields: [
    defineField({name: 'title', title: 'Título', type: 'string', group: 'article', validation: (rule) => rule.required().max(140)}),
    defineField({name: 'heading', title: 'Encabezado H1 alternativo', type: 'string', group: 'seo'}),
    defineField({
      name: 'slug', title: 'URL del artículo', type: 'slug', group: 'seo',
      options: {
        source: 'title', maxLength: 90,
        slugify: (value) => value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 90).replace(/-$/, ''),
      },
      validation: (rule) => rule.required().custom((value) => value?.current && !slugPattern.test(value.current) ? 'Usá letras minúsculas, números y guiones.' : true),
    }),
    defineField({
      name: 'previousSlugs', title: 'URLs anteriores', type: 'array', group: 'seo',
      description: 'Ingresá cada parte posterior a /blog/. La web redirige al artículo publicado.',
      of: [defineArrayMember({type: 'string', validation: (rule) => rule.regex(slugPattern)})],
      validation: (rule) => rule.unique(),
    }),
    defineField({name: 'categoryRef', title: 'Categoría', type: 'reference', to: [{type: 'articleCategory'}], group: 'article',
      validation: (rule) => rule.custom((value, context) => value?._ref || context.document?.category ? true : 'Elegí o creá una categoría.')}),
    defineField({name: 'category', title: 'Categoría anterior', type: 'string', group: 'article', readOnly: true, hidden: ({value}) => !value}),
    defineField({name: 'fieldExperience', title: 'Mostrar como experiencia en campo', type: 'boolean', group: 'article',
      description: 'Marcá esta opción solo para experiencias reales con material cuyo uso esté autorizado.'}),
    defineField({name: 'author', title: 'Autor', type: 'string', group: 'article', initialValue: 'Equipo VIRX', validation: (rule) => rule.required()}),
    defineField({
      name: 'publishedAt', title: 'Fecha y hora de publicación', type: 'datetime', group: 'publication',
      description: 'Fecha que se muestra al lector. Al publicar automáticamente se usa la fecha programada.',
      initialValue: () => new Date().toISOString(),
      validation: (rule) => rule.required().custom((value) => value && Date.parse(value) > Date.now()
        ? 'Para una fecha futura, usá la programación de borradores.' : true),
    }),
    defineField({
      name: 'publishScheduledAt', title: 'Programar borrador', type: 'datetime', group: 'publication',
      hidden: process.env.SANITY_STUDIO_SCHEDULE_ENABLED !== 'true',
      description: 'Elegí fecha y hora y dejá el artículo como borrador. Se publica la última versión guardada al ejecutarse el calendario. Para cancelar, borrá esta fecha.',
      validation: (rule) => rule.custom((value) => value
        ? 'La fecha está programada. Para publicar manualmente, primero borrá la programación.' : true),
    }),
    defineField({name: 'seoTitle', title: 'Título SEO', type: 'string', group: 'seo', validation: (rule) => rule.max(70).warning('El título puede acortarse en Google.')}),
    defineField({name: 'seoDescription', title: 'Metadescripción', type: 'text', rows: 3, group: 'seo', validation: (rule) => rule.required().max(170)}),
    defineField({name: 'keywords', title: 'Términos de referencia', type: 'array', of: [{type: 'string'}], group: 'seo'}),
    defineField({name: 'cover', title: 'Imagen de portada', type: 'image', group: 'article'}),
    defineField({name: 'localCover', title: 'Portada previa del sitio', type: 'string', group: 'article', readOnly: true, hidden: ({value}) => !value}),
    defineField({name: 'coverAlt', title: 'Texto alternativo de la portada', type: 'string', group: 'seo',
      validation: (rule) => rule.custom((value, context) => (context.document?.cover?.asset || context.document?.localCover) && !value?.trim() ? 'Describí la portada.' : true)}),
    defineField({
      name: 'body', title: 'Contenido', type: 'array', group: 'article', validation: (rule) => rule.required().min(1),
      of: [
        defineArrayMember({
          type: 'block',
          styles: [{title: 'Párrafo', value: 'normal'}, {title: 'Encabezado H2', value: 'h2'}, {title: 'Encabezado H3', value: 'h3'}, {title: 'Cita', value: 'blockquote'}],
          lists: [{title: 'Viñetas', value: 'bullet'}, {title: 'Numerada', value: 'number'}],
          marks: {decorators: [{title: 'Negrita', value: 'strong'}, {title: 'Cursiva', value: 'em'}], annotations: [link]},
        }),
        defineArrayMember({type: 'image', fields: [defineField({name: 'alt', title: 'Texto alternativo', type: 'string', validation: (rule) => rule.required()})]}),
        defineArrayMember({
          type: 'object', name: 'video', title: 'Video de YouTube',
          fields: [
            defineField({name: 'title', title: 'Título del video', type: 'string', validation: (rule) => rule.required()}),
            defineField({name: 'youtubeId', title: 'ID del video', type: 'string', validation: (rule) => rule.required().regex(/^[\w-]{11}$/)}),
          ],
        }),
        defineArrayMember({
          name: 'articleTable', type: 'object', title: 'Tabla',
          fields: [
            defineField({name: 'caption', title: 'Título de tabla', type: 'string'}),
            defineField({name: 'rows', title: 'Filas. La primera es el encabezado.', type: 'array',
              validation: (rule) => rule.required().min(1).custom((rows) => !rows || rows.every((row) => row.cells?.length === rows[0].cells?.length) ? true : 'Todas las filas deben tener el mismo número de celdas.',
              ), of: [defineArrayMember({
                name: 'articleRow', type: 'object', title: 'Fila',
                fields: [defineField({name: 'cells', title: 'Celdas', type: 'array', of: [{type: 'string'}], validation: (rule) => rule.required().min(1)})],
                preview: {select: {title: 'cells.0'}},
              })],
            }),
          ],
          preview: {select: {title: 'caption'}, prepare: ({title}) => ({title: title || 'Tabla'})},
        }),
      ],
    }),
    defineField({name: 'ctaLabel', title: 'Texto del botón comercial', type: 'string', group: 'article', validation: (rule) => rule.max(58)}),
    defineField({name: 'ctaTarget', title: 'Destino del botón', type: 'string', group: 'article', options: {list: [
      {title: 'Producto', value: 'product'}, {title: 'Contacto', value: 'contact'}, {title: 'WhatsApp', value: 'whatsapp'},
    ]}}),
  ],
  preview: {select: {title: 'title', subtitle: 'category', media: 'cover'}},
});

const pageSeo = defineType({
  name: 'pageSeo', title: 'SEO de página', type: 'document',
  fields: [
    defineField({name: 'title', title: 'Título SEO', type: 'string', validation: (rule) => rule.required().max(70)}),
    defineField({name: 'description', title: 'Metadescripción', type: 'text', rows: 3, validation: (rule) => rule.required().max(170)}),
    ...[['heroAlt', 'Imagen principal'], ['productAlt', 'Detalle del producto'], ['storyAlt', 'Imagen de Nosotros']].map(([name, title]) =>
      defineField({name, title: 'Texto alternativo · ' + title, type: 'string', hidden: ({document}) => document?._id?.replace(/^drafts\./, '') !== 'virx-home-seo'})),
  ],
});

const articleCategory = defineType({
  name: 'articleCategory', title: 'Categoría', type: 'document',
  fields: [defineField({name: 'title', title: 'Nombre', type: 'string', validation: (rule) => rule.required().min(2).max(65)})],
});

export const schemaTypes = [article, articleCategory, pageSeo];
