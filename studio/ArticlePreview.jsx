/* eslint-disable @next/next/no-img-element -- Sanity Studio is a separate Vite application. */
import React from 'react';
import {PortableText} from '@portabletext/react';
import {Card, Heading, Stack, Text} from '@sanity/ui';
import {useClient} from 'sanity';

export default function ArticlePreview({document}) {
  const article = document.displayed;
  const {projectId, dataset} = useClient({apiVersion: '2025-02-19'}).config();
  const imageSource = (asset, local) => {
    const match = /^image-([a-z0-9]+)-(\d+x\d+)-([a-z0-9]+)$/.exec(asset?._ref);
    return match ? `https://cdn.sanity.io/images/${projectId}/${dataset}/${match[1]}-${match[2]}.${match[3]}?w=900&auto=format`
      : typeof local === 'string' && /^\/[a-z0-9_-]+\.(?:webp|jpe?g|png)$/i.test(local)
        ? 'https://www.virx.com.ar' + local
        : null;
  };
  if (!article) return <Card padding={5}><Text>Guardá el borrador para ver el artículo.</Text></Card>;
  const cover = imageSource(article.cover?.asset, article.localCover);

  return (
    <Card padding={5} style={{minHeight: '100%', overflow: 'auto'}}>
      <Stack space={5}>
        {document.published?.slug?.current && <Text size={1}>
          <a href={`https://www.virx.com.ar/blog/${encodeURIComponent(document.published.slug.current)}`} target="_blank" rel="noreferrer">Abrir artículo publicado ↗</a>
        </Text>}
        <Text size={1} muted>{article.category || 'Artículo'} · {article.author || 'Equipo VIRX'}</Text>
        <Heading as="h1" size={4}>{article.heading || article.title || 'Artículo sin título'}</Heading>
        {cover && <img style={{maxWidth: '100%'}} src={cover} alt={article.coverAlt || ''} />}
        <div style={{lineHeight: 1.65}}>
          <PortableText value={article.body || []} components={{
            marks: {link: ({children}) => <span style={{textDecoration: 'underline'}}>{children}</span>},
            types: {
              image: ({value}) => {
                const src = imageSource(value.asset);
                return src && <img style={{maxWidth: '100%'}} src={src} alt={value.alt || ''} />;
              },
              video: ({value}) => <p>Video · {value.title}</p>,
              articleTable: ({value}) => <table>
                {value.caption && <caption>{value.caption}</caption>}
                <tbody>{value.rows?.map((row, index) => <tr key={row._key}>
                  {row.cells?.map((cell, col) => index ? <td key={col}>{cell}</td> : <th key={col}>{cell}</th>)}
                </tr>)}</tbody>
              </table>,
            },
          }} />
        </div>
        <Text><strong>{article.ctaLabel || 'Conocé VIRX'}</strong></Text>
        <Card padding={4} border>
          <Stack space={3}>
            <Text weight="semibold">{article.seoTitle || article.title || 'Título SEO'}</Text>
            <Text size={1} muted>virx.com.ar/blog/{article.slug?.current || 'url-del-articulo'}</Text>
            <Text>{article.seoDescription || 'Agregá una metadescripción.'}</Text>
          </Stack>
        </Card>
      </Stack>
    </Card>
  );
}
