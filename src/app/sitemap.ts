import type { MetadataRoute } from "next";
import { getPosts, getSeo } from "@/lib/editorial";
import { siteUrl } from "@/lib/site";

export const revalidate = 60;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [posts, home, blog] = await Promise.all([getPosts(), getSeo("home"), getSeo("blog")]);
  return [
    { url: siteUrl + "/", lastModified: home?.modifiedAt, changeFrequency: "weekly", priority: 1 },
    { url: siteUrl + "/blog", lastModified: blog?.modifiedAt },
    { url: siteUrl + "/privacidad" },
    ...posts.map(({ slug, modifiedAt, publishedAt }) => ({
      url: `${siteUrl}/blog/${slug}`,
      lastModified: modifiedAt ?? publishedAt,
    })),
  ];
}
