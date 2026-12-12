import type { MetadataRoute } from "next";
import { blogPosts } from "@/lib/blogData";
import { siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: siteUrl + "/", lastModified: "2026-12-12", changeFrequency: "weekly", priority: 1 },
    { url: siteUrl + "/blog" },
    ...blogPosts.map(({ slug }) => ({ url: `${siteUrl}/blog/${slug}` })),
  ];
}
