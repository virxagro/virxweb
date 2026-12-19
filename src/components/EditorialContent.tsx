import { PortableText } from "@portabletext/react";
import Image from "next/image";
import Link from "next/link";
import type { EditorialPost } from "@/lib/editorial";

function safeHref(value: unknown) {
  if (typeof value !== "string") return undefined;
  if (/[\u0000-\u0020\u007f]/.test(value)) return undefined;
  if (/^\/(?![\\/])/.test(value) && !value.includes("\\")) return value;
  if (value.startsWith("#")) return value;
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.href : undefined;
  } catch {
    return undefined;
  }
}

export function safeImage(value: unknown) {
  if (typeof value !== "string") return undefined;
  if (/^\/[a-z0-9/_-]+\.(png|jpe?g|webp|avif)$/i.test(value)) return value;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && url.hostname === "cdn.sanity.io" && url.pathname.startsWith("/images/") ? url.href : undefined;
  } catch {
    return undefined;
  }
}

export default function EditorialContent({ body }: { body: NonNullable<EditorialPost["body"]> }) {
  return (
    <PortableText value={body} components={{
      marks: {
        link: ({ value, children }) => {
          const href = safeHref(value?.href);
          if (!href) return <>{children}</>;
          const product = href === "/" || href === "/#producto";
          return <Link className="text-virx-cyan hover:underline" href={href}
            data-contact-channel={product ? "product" : undefined}
            data-contact-placement={product ? "article_body" : undefined}>{children}</Link>;
        },
      },
      types: {
        image: ({ value }) => {
          const src = safeImage(value.url);
          if (!src || typeof value.alt !== "string") return null;
          return <figure className="relative aspect-video w-full">
            <Image src={src} alt={value.alt} fill sizes="(max-width: 768px) 100vw, 730px" className="object-contain" />
          </figure>;
        },
        video: ({ value }) => {
          const id = value.youtubeId;
          if (typeof id !== "string" || !/^[\w-]{11}$/.test(id)) return null;
          return <p><a className="text-virx-cyan underline" href={`https://www.youtube.com/watch?v=${id}`} target="_blank" rel="noreferrer">
            {value.title || "Ver video en YouTube"}
          </a></p>;
        },
        articleTable: ({ value }) => {
          const rows = Array.isArray(value.rows) ? value.rows : [];
          return <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-base">
              {value.caption && <caption className="mb-3 text-left">{value.caption}</caption>}
              <tbody>{rows.map((row: { _key: string; cells: string[] }, index: number) =>
                <tr className="border-b border-white/20" key={row._key}>{row.cells?.map((cell, column) =>
                  index === 0 ? <th scope="col" className="p-3" key={column}>{cell}</th> : <td className="p-3" key={column}>{cell}</td>
                )}</tr>
              )}</tbody>
            </table>
          </div>;
        },
      },
    }} />
  );
}
