import { isValidElement } from "react";
import type { EditorialPost } from "./editorial";

function getText(node: unknown): string {
  if (typeof node === "string") return node;
  if (Array.isArray(node)) return node.map(getText).join(" ");
  if (isValidElement<{ children?: unknown }>(node)) return getText(node.props.children);
  return "";
}

export function readingMinutes(post: EditorialPost) {
  const articleText = post.body
    ? post.body.flatMap(block => block.children ?? []).map(span => span.text ?? "").join(" ")
    : getText(post.content);
  return Math.max(1, Math.ceil(articleText.trim().split(/\s+/).length / 210));
}

export function articleDate(iso: string) {
  return new Date(iso.length === 10 ? iso + "T12:00:00Z" : iso).toLocaleDateString("es-AR", {
    month: "long", day: "numeric", year: "numeric", timeZone: "America/Argentina/Buenos_Aires",
  });
}

export function categoryAnchor(category: string) {
  return "tema-" + category.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}
