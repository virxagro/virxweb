import BlogCard from "./BlogCard";
import { blogPosts } from "@/lib/blogData";
import { CloudRain } from "lucide-react";
import { getPosts } from "@/lib/editorial";

interface BlogSectionProps {
  limit?: number;
}

export default async function BlogSection({ limit }: BlogSectionProps) {
  const posts = await getPosts();
  const displayedPosts = limit ? posts.slice(0, limit) : posts;

  return (
    <section className="w-full">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {displayedPosts.map((post) => (
          <BlogCard
            key={post.slug}
            title={post.title}
            date={new Date(post.publishedAt.length === 10 ? post.publishedAt + "T12:00:00Z" : post.publishedAt).toLocaleDateString('es-AR', {
              month: 'long',
              day: 'numeric',
              year: 'numeric',
              timeZone: 'America/Argentina/Buenos_Aires',
            })}
            category={post.category}
            slug={post.slug}
            Icon={blogPosts.find(item => item.slug === post.slug)?.icon ?? CloudRain}
          />
        ))}
      </div>
    </section>
  );
}
