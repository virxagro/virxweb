import { blogPosts, type BlogPost } from "./blogData";

const project = process.env.SANITY_PROJECT_ID;
const dataset = process.env.SANITY_DATASET || "production";

export type EditorialPost = Omit<BlogPost, "icon" | "content"> & {
  content?: BlogPost["content"];
  body?: import("@portabletext/react").PortableTextBlock[];
  previousSlugs?: string[];
  ctaLabel?: string;
  ctaTarget?: "product" | "contact" | "whatsapp";
  modifiedAt?: string;
  fieldExperience?: boolean;
};

type PageSeo = {
  title?: string;
  description?: string;
  heroAlt?: string;
  productAlt?: string;
  storyAlt?: string;
  modifiedAt?: string;
};

async function queryEditorial<T>(query: string): Promise<T> {
  if (!project || !/^[a-z0-9]+$/.test(project) || !/^[a-z0-9_-]+$/.test(dataset)) {
    throw new Error("Invalid Sanity configuration");
  }
  const url = new URL(`https://${project}.api.sanity.io/v2025-02-19/data/query/${dataset}`);
  url.searchParams.set("perspective", "published");
  url.searchParams.set("query", query);
  const token = process.env.SANITY_READ_TOKEN;
  const response = await fetch(url, {
    headers: token ? { Authorization: "Bearer " + token } : {},
    next: { revalidate: 60 },
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error(`Editorial API returned ${response.status}`);
  const data = await response.json();
  return data.result as T;
}

export async function getPosts(): Promise<EditorialPost[]> {
  if (!project) return blogPosts;
  return queryEditorial<EditorialPost[]>(`*[
    _type == "article" && defined(slug.current) &&
    defined(publishedAt) && dateTime(publishedAt) <= dateTime(now())
  ] | order(publishedAt desc) {
    "slug": slug.current, title, "h1": coalesce(heading, title),
    "metaTitle": coalesce(seoTitle, title + " | VIRX"),
    "metaDescription": seoDescription, author, "category": coalesce(categoryRef->title, category, "Blog"), publishedAt,
    "modifiedAt": select(_updatedAt != _createdAt => _updatedAt),
    "keywords": coalesce(keywords, []), "imageUrl": coalesce(cover.asset->url, localCover),
    "imageAlt": coverAlt, previousSlugs, ctaLabel, ctaTarget, fieldExperience,
    body[]{..., _type == "image" => {"url": asset->url}}
  }`);
}

export async function getSeo(page: "home" | "blog"): Promise<PageSeo | null> {
  if (!project) return null;
  const id = page === "home" ? "virx-home-seo" : "virx-blog-seo";
  return queryEditorial<PageSeo | null>(`*[_id == "${id}"][0] {
    title, description, heroAlt, productAlt, storyAlt, "modifiedAt": _updatedAt
  }`);
}
