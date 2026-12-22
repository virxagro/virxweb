import { Metadata } from 'next';
import Image from 'next/image';
import { productPhoto, siteUrl, whatsapp } from '@/lib/site';
import { pageMetadata } from '@/lib/metadata';
import StructuredData from '@/components/StructuredData';
import { notFound, permanentRedirect } from 'next/navigation';
import { getPosts, type EditorialPost } from "@/lib/editorial";
import EditorialContent, { safeImage } from "@/components/EditorialContent";
import Link from 'next/link';
import { articleDate, categoryAnchor, readingMinutes } from '@/lib/article-details';

type Props = { params: Promise<{ slug: string }> };

export const revalidate = 60;

function findPost(posts: EditorialPost[], slug: string) {
  const post = posts.find(item => item.slug === slug);
  if (post) return post;
  const replacement = posts.find(item => item.previousSlugs?.includes(slug));
  if (replacement) permanentRedirect("/blog/" + replacement.slug);
  notFound();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = findPost(await getPosts(), slug);
  const image = safeImage(post.imageUrl);

  return pageMetadata({
    path: "/blog/" + slug,
    title: post.metaTitle,
    description: post.metaDescription,
    keywords: post.keywords,
    article: { publishedTime: post.publishedAt, modifiedTime: post.modifiedAt, author: post.author },
    image: image ? { url: image, alt: post.imageAlt || post.title } : undefined,
  });
}

export async function generateStaticParams() {
  return (await getPosts()).map((post) => ({
    slug: post.slug,
  }));
}

export default async function BlogPost({ params }: Props) {
  const { slug } = await params;
  const posts = await getPosts();
  const post = findPost(posts, slug);
  const cover = safeImage(post.imageUrl);
  const related = posts.filter(item => item.slug !== slug)
    .sort((a, b) => Number(b.category === post.category) - Number(a.category === post.category)).slice(0, 3);
  const cta = post.ctaTarget === "whatsapp" ? whatsapp : post.ctaTarget === "contact" ? "/#contacto" : "/#producto";
  const ctaChannel = post.ctaTarget === "whatsapp" ? "whatsapp" : post.ctaTarget === "contact" ? "section" : "product";
  const articleUrl = siteUrl + "/blog/" + slug;
  const shareText = encodeURIComponent(post.title + " " + articleUrl);

  return (
    <article className="bg-[#080f19] min-h-screen pt-12 md:pt-16 pb-24 text-white">
      <StructuredData data={{ "@graph": [{
        "@type": "BlogPosting",
        headline: post.h1,
        description: post.metaDescription,
        datePublished: post.publishedAt,
        dateModified: post.modifiedAt ?? post.publishedAt,
        mainEntityOfPage: siteUrl + "/blog/" + slug,
        inLanguage: "es-AR",
        author: { "@type": post.author === "Equipo VIRX" ? "Organization" : "Person", name: post.author, url: siteUrl + "/#nosotros" },
        publisher: { "@type": "Organization", name: "VIRX", url: siteUrl },
        image: cover && new URL(cover, siteUrl).href,
      }, {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Inicio", item: siteUrl + "/" },
          { "@type": "ListItem", position: 2, name: "Blog", item: siteUrl + "/blog" },
          { "@type": "ListItem", position: 3, name: post.title, item: siteUrl + "/blog/" + slug },
        ],
      }] }} />
      <header className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 mb-16 text-center">
        <Link href="/blog" className="text-virx-cyan font-bold uppercase tracking-widest text-xs mb-8 inline-block hover:text-white transition-colors">
          ← Volver al Blog
        </Link>
        <div className="mb-6 flex flex-wrap justify-center items-center gap-x-4 gap-y-2 text-white/65 text-sm font-medium">
          <Link href={`/blog#${categoryAnchor(post.category)}`} className="px-3 py-1 bg-white/5 rounded-full border border-white/10 hover:text-white">{post.category}</Link>
          <time dateTime={post.publishedAt}>{articleDate(post.publishedAt)}</time>
          <span>{readingMinutes(post)} min de lectura</span>
          {post.modifiedAt && articleDate(post.modifiedAt) !== articleDate(post.publishedAt) && (
            <span>Actualizado el <time dateTime={post.modifiedAt}>{articleDate(post.modifiedAt)}</time></span>
          )}
        </div>
        <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tighter leading-tight mb-8">
          {post.h1}
        </h1>
        <div className="flex justify-center items-center gap-3 text-white/70">
          <div className="w-10 h-10 rounded-full bg-virx-cyan/20 flex items-center justify-center text-virx-cyan font-bold border border-virx-cyan/30">
            V
          </div>
          <span className="font-medium">Por {post.author}</span>
        </div>
      </header>

      {/* Imagen Principal */}
      {cover && (
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 mb-16">
          <div className={`relative mx-auto w-full overflow-hidden rounded-3xl border border-white/10 ${cover === productPhoto.src ? "aspect-[1122/1402] max-w-[520px]" : "h-[clamp(250px,58vw,580px)]"}`}>
            <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A] to-transparent opacity-30"></div>
            <Image fill sizes="(max-width: 1024px) 100vw, 1024px"
              src={cover}
              alt={post.imageAlt || post.title} 
              className={cover.endsWith(".webp") ? "object-contain" : "object-cover"}
            />
          </div>
        </div>
      )}

      {/* Contenido (Custom Tailwind Typography) */}
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div data-article-body data-article-slug={post.slug} data-article-category={post.category} className="text-lg md:text-xl text-white/80 leading-relaxed space-y-6 [&>h2]:text-3xl md:[&>h2]:text-4xl [&>h2]:font-extrabold [&>h2]:text-white [&>h2]:mt-16 [&>h2]:mb-6 [&>h2]:tracking-tight [&>h3]:text-2xl [&>h3]:font-bold [&>h3]:text-white [&>h3]:mt-10 [&>h3]:mb-4 [&>ul]:list-disc [&>ul]:pl-6 [&>ul]:space-y-2 [&>ol]:list-decimal [&>ol]:pl-6 [&>ol]:space-y-2 [&>a]:text-virx-cyan [&>a:hover]:underline">
          {post.body ? <EditorialContent body={post.body} /> : post.content}
        </div>
        {post.body && <div className="my-12">
          <Link className="button primary" href={cta} data-contact-channel={ctaChannel} data-contact-placement="article_cta">
            {post.ctaLabel || "Conocé VIRX"}
          </Link>
        </div>}
        <nav aria-label="Compartir este artículo" className="mt-10 flex flex-wrap gap-x-5 gap-y-3 text-sm">
          <a href={`https://wa.me/?text=${shareText}`} className="underline">Compartir por WhatsApp</a>
          <a href={`mailto:?subject=${encodeURIComponent(post.title)}&body=${encodeURIComponent(articleUrl)}`} className="underline">Compartir por correo</a>
        </nav>
        {related.length > 0 && <section className="mt-14 border-t border-white/15 pt-8">
          <h2 className="mb-4 text-2xl font-bold">Artículos relacionados</h2>
          <ul className="space-y-3">{related.map(item => (
            <li key={item.slug}><Link className="text-virx-cyan underline" href={`/blog/${item.slug}`}>{item.title}</Link></li>
          ))}</ul>
        </section>}
      </div>
    </article>
  );
}
