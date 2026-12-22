const api = 'https://i5nwoqcp.api.sanity.io/v2025-02-19';
const dataset = 'production';
const token = process.env.SANITY_SCHEDULE_TOKEN;

if (!token) throw new Error('Falta el secreto SANITY_SCHEDULE_TOKEN.');

async function request(path, body) {
  const headers = {Authorization: 'Bearer ' + token};
  if (body) headers['Content-Type'] = 'application/json';
  const response = await fetch(api + path, {
    headers,
    method: body ? 'POST' : 'GET',
    body: body && JSON.stringify(body),
    signal: AbortSignal.timeout(15000),
  });
  if (response.status === 409 && body) return null;
  if (!response.ok) throw new Error('HTTP ' + response.status + ' al consultar el calendario.');
  return response.json();
}

async function query(expression, parameters = {}) {
  const url = new URLSearchParams({perspective: 'raw', query: expression});
  for (const [key, value] of Object.entries(parameters)) url.set('$' + key, JSON.stringify(value));
  return (await request('/data/query/' + dataset + '?' + url)).result;
}

function isReady(draft) {
  return /^drafts\.[a-zA-Z0-9_-]+$/.test(draft._id) && draft._rev
    && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(draft.slug?.current ?? '')
    && draft.title?.trim() && draft.author?.trim()
    && (draft.category || draft.categoryRef?._ref)
    && draft.seoDescription?.trim() && draft.body?.length
    && (!(draft.cover?.asset || draft.localCover) || draft.coverAlt?.trim())
    && draft.body.every(block => block._type !== 'image' || block.alt?.trim());
}

const drafts = await query(`*[_type == "article" && _id in path("drafts.*") &&
  defined(publishScheduledAt) && dateTime(publishScheduledAt) <= dateTime(now())]
  | order(publishScheduledAt asc)[0...20]`);
let invalid = 0;

for (const draft of drafts) {
  if (!isReady(draft)) {
    invalid++;
    continue;
  }
  const {_id: draftId, _rev: revision, publishScheduledAt} = draft;
  const article = Object.fromEntries(Object.entries(draft).filter(([key]) =>
    !['_id', '_rev', '_createdAt', '_updatedAt', 'publishScheduledAt'].includes(key)));
  const publishedId = draftId.slice('drafts.'.length);
  const conflicts = await query(`count(*[_type == "article" && _id != $published && _id != $draft &&
    !(_id in path("versions.**")) && (slug.current == $slug || $slug in previousSlugs)])`,
  {published: publishedId, draft: draftId, slug: article.slug.current});
  if (conflicts) {
    invalid++;
    continue;
  }
  const result = await request('/data/mutate/' + dataset + '?visibility=sync', {
    mutations: [
      {patch: {id: draftId, ifRevisionID: revision, unset: ['publishScheduledAt']}},
      {createOrReplace: {...article, _id: publishedId, publishedAt: publishScheduledAt}},
      {delete: {id: draftId}},
    ],
  });
  if (result) console.log('Publicación programada completada.');
}

if (invalid) throw new Error(`${invalid} borrador(es) programado(s) requieren revisión de los campos o la URL.`);
if (!drafts.length) console.log('Sin publicaciones pendientes para esta ejecución.');
