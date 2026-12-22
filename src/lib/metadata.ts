import type { Metadata } from "next";
import { panorama } from "./site";

type PageInfo = {
  path: string;
  title: string;
  description: string;
  keywords: string[];
  image?: { url: string; alt: string };
  article?: { publishedTime: string; modifiedTime?: string; author: string };
};

export function pageMetadata({ path, title, description, keywords, image, article }: PageInfo): Metadata {
  const images = [image ?? panorama];
  return {
    title,
    description,
    keywords,
    robots: { index: true, follow: true, "max-image-preview": "large" },
    alternates: { canonical: path },
    openGraph: {
      siteName: "VIRX",
      locale: "es_AR",
      url: path,
      title,
      description,
      images,
      ...(article
        ? { type: "article", publishedTime: article.publishedTime, modifiedTime: article.modifiedTime, authors: [article.author] }
        : { type: "website" }),
    },
    twitter: { card: "summary_large_image", title, description, images },
  };
}
