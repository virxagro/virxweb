import BlogCard from "./BlogCard";
import { blogPosts } from "@/lib/blogData";
import { CloudRain } from "lucide-react";
import { getPosts, type EditorialPost } from "@/lib/editorial";
import { articleDate, categoryAnchor, readingMinutes } from "@/lib/article-details";

interface BlogSectionProps {
  limit?: number;
}

export default async function BlogSection({ limit }: BlogSectionProps) {
  const posts = await getPosts();
  const groups = new Map<string, EditorialPost[]>();
  for (const post of posts) {
    const group = groups.get(post.category) ?? [];
    group.push(post);
    groups.set(post.category, group);
  }

  function cards(entries: EditorialPost[], grouped = false) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {entries.map((post) => (
          <BlogCard
            key={post.slug}
            title={post.title}
            date={articleDate(post.publishedAt)}
            dateTime={post.publishedAt}
            minutes={readingMinutes(post)}
            heading={grouped ? "h3" : "h2"}
            category={post.category}
            slug={post.slug}
            Icon={blogPosts.find(item => item.slug === post.slug)?.icon ?? CloudRain}
          />
        ))}
      </div>
    );
  }

  if (limit) return cards(posts.slice(0, limit));

  return (
    <section className="w-full space-y-12">
      {groups.size > 1 && <nav aria-label="Temas del blog" className="flex flex-wrap justify-center gap-3">
        {[...groups.keys()].map(category => (
          <a key={category} href={`#${categoryAnchor(category)}`} className="button outline">{category}</a>
        ))}
      </nav>}
      {[...groups].map(([category, entries]) => (
        <section key={category} id={categoryAnchor(category)} className="scroll-mt-28 space-y-5">
          <h2 className="text-2xl font-bold text-white">{category}</h2>
          {cards(entries, true)}
        </section>
      ))}
    </section>
  );
}
