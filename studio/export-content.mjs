// Run from the repository root. Import the resulting NDJSON into an empty dataset.
import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';

const studioDirectory = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(studioDirectory, '..');
const localRequire = createRequire(path.join(root, 'package.json'));
const ts = localRequire('typescript');

const exportsObject = {};
const source = fs.readFileSync(path.join(root, 'src/lib/blogData.tsx'), 'utf8');
const compiled = ts.transpileModule(source, {
  compilerOptions: {module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022},
}).outputText;
new Function('require', 'exports', compiled)((id) => id === './site'
  ? {productPhoto: {src: '/virx-lluvia.webp', alt: 'Pluviómetro VIRX instalado en el campo bajo la lluvia al atardecer'}}
  : localRequire(id), exportsObject);

const array = (children) => Array.isArray(children) ? children.flat(Infinity) : [children];
const text = (nodes) => array(nodes).map((node) => typeof node === 'string' || typeof node === 'number'
  ? String(node) : node?.props ? text(node.props.children) : '').join('').trim();

function articleDocument(post) {
  let sequence = 0;
  const key = () => String(++sequence);

  function block(nodes, style = 'normal', listItem) {
    const markDefs = [];
    function spans(elements, marks = []) {
      return array(elements).flatMap((node) => {
        if (typeof node === 'string' || typeof node === 'number') {
          return [{_type: 'span', _key: key(), text: String(node), marks}];
        }
        if (!node?.props) return [];
        if (node.props.href) {
          const mark = key();
          markDefs.push({_type: 'link', _key: mark, href: node.props.href});
          return spans(node.props.children, [...marks, mark]);
        }
        return spans(node.props.children, typeof node.type === 'string' && ['strong', 'em'].includes(node.type)
          ? [...marks, node.type] : marks);
      });
    }
    return {_type: 'block', _key: key(), style, children: spans(nodes), markDefs,
      ...(listItem ? {listItem, level: 1} : {})};
  }

  function blocks(nodes) {
    return array(nodes).flatMap((node) => {
      if (!node?.props || node.type?.name === 'BlogCTA') return [];
      const children = node.props.children;
      if (['p', 'h2', 'h3'].includes(node.type)) return [block(children, node.type === 'p' ? 'normal' : node.type)];
      if (node.type === 'div' && array(children).some((child) => child?.props?.href)) return [block(children)];
      if (node.type === 'ul' || node.type === 'ol') {
        return array(children).filter((item) => item?.type === 'li')
          .map((item) => block(item.props.children, 'normal', node.type === 'ul' ? 'bullet' : 'number'));
      }
      if (node.type === 'table') {
        const rows = array(children).flatMap((section) => array(section?.props?.children))
          .filter((row) => row?.type === 'tr')
          .map((row) => ({
            _type: 'articleRow', _key: key(),
            cells: array(row.props.children).filter((cell) => ['td', 'th'].includes(cell?.type)).map((cell) => text(cell.props.children)),
          }));
        return [{_type: 'articleTable', _key: key(), rows}];
      }
      return blocks(children);
    });
  }

  return {
    _id: 'virx-article-' + post.slug, _type: 'article', title: post.title, heading: post.h1,
    slug: {_type: 'slug', current: post.slug}, seoTitle: post.metaTitle, seoDescription: post.metaDescription,
    category: post.category, author: post.author, publishedAt: post.publishedAt + 'T12:00:00.000Z',
    keywords: post.keywords, localCover: post.imageUrl, coverAlt: post.imageAlt,
    ctaTarget: 'product', ctaLabel: 'Conocé VIRX', body: blocks(post.content),
  };
}

const docs = exportsObject.blogPosts.map(articleDocument);
if (docs.length !== 6 || docs.some((doc) => doc.body.length < 5)) throw new Error('Revisar el contenido exportado.');
const destination = process.argv[2] || path.join(studioDirectory, 'contenido.ndjson');
fs.writeFileSync(destination, docs.map((doc) => JSON.stringify(doc)).join('\n') + '\n', 'utf8');
console.log(`Exportados ${docs.length} artículos a ${destination}`);
