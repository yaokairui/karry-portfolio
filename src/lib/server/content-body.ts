import { parseFragment, type DefaultTreeAdapterTypes } from "parse5";
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
import remarkRehype from "remark-rehype";
import rehypeStringify from "rehype-stringify";

export const uploadedImage =
  /^\/media\/[a-f0-9-]{36}\.(?:webp|png|jpe?g|gif|avif)$/i;
const diagramPath = "/images/writing/content-flow.png";
const tags = new Set(
  "p div br h2 h3 h4 h5 h6 strong b em i s u del blockquote pre code ul ol li a img figure figcaption table thead tbody tfoot tr th td hr sub sup".split(
    " ",
  ),
);
const discard = new Set([
  "script",
  "style",
  "template",
  "svg",
  "math",
  "iframe",
  "noscript",
  "object",
  "embed",
]);
const escapeText = (text: string) =>
  text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const markdown = unified()
  .use(remarkParse)
  .use(remarkGfm)
  .use(remarkRehype, { allowDangerousHtml: true })
  .use(rehypeStringify, { allowDangerousHtml: true });

type Node = DefaultTreeAdapterTypes.ChildNode;
const plainText = (node: Node): string =>
  "value" in node
    ? node.value
    : "childNodes" in node
      ? node.childNodes.map(plainText).join("")
      : "";

/** Only the formatted content accepted by the editor can reach the public page. */
export function formattedBody(html: string) {
  const headings: { depth: number; text: string; slug: string }[] = [];
  const ids = new Set<string>();
  const nextSuffix = new Map<string, number>();
  function serialize(node: Node, depth = 0): string {
    if (depth > 80) throw new Error("正文的嵌套层数过多。");
    if ("value" in node) return escapeText(node.value);
    if (!("tagName" in node) || discard.has(node.tagName)) return "";
    const tag = node.tagName;
    const children = node.childNodes
      .map((child) => serialize(child, depth + 1))
      .join("");
    if (!tags.has(tag)) return children;
    const attr = (key: string) =>
      node.attrs.find((a) => a.name === key)?.value ?? "";
    let attrs = "";
    if (tag === "img") {
      const src = attr("src");
      if (!uploadedImage.test(src) && src !== diagramPath) return "";
      return `<img src="${escapeText(src)}" alt="${escapeText(attr("alt"))}" loading="lazy">`;
    }
    if (tag === "a") {
      const href = attr("href");
      if (
        /^(https?:\/\/|mailto:|#|\/(?!\/))/i.test(href) &&
        !/[\\\s\p{Cc}]/u.test(href)
      )
        attrs = ` href="${escapeText(href)}"`;
    }
    if (tag === "ol" && /^\d{1,7}$/.test(attr("start")))
      attrs = ` start="${attr("start")}"`;
    if (tag === "h2" || tag === "h3") {
      const text = plainText(node).trim();
      const base =
        text
          .toLowerCase()
          .replace(/[^\p{L}\p{N}\s_-]/gu, "")
          .trim()
          .replace(/\s+/g, "-") || "section";
      let slug = base;
      if (ids.has(base)) {
        let suffix = nextSuffix.get(base) ?? 1;
        do {
          slug = `${base}-${suffix++}`;
        } while (ids.has(slug));
        nextSuffix.set(base, suffix);
      }
      ids.add(slug);
      attrs = ` id="${escapeText(slug)}"`;
      headings.push({ depth: Number(tag.slice(1)), text, slug });
    }
    if (tag === "br" || tag === "hr") return `<${tag}>`;
    return `<${tag}${attrs}>${children}</${tag}>`;
  }
  return {
    html: parseFragment(html)
      .childNodes.map((child) => serialize(child))
      .join(""),
    headings,
  };
}

export function sourceBody(markup: string) {
  // The existing bilingual Astro publishing notes embed this bundled diagram via MDX.
  const content = markup
    .replace(
      /^import diagram from "\.\.\/\.\.\/\.\.\/assets\/blog\/content-flow\.png";\s*$/m,
      "",
    )
    .replaceAll("src={diagram.src}", `src="${diagramPath}"`)
    .replace(/\s+(?:width|height)=\{diagram\.(?:width|height)\}/g, "");
  return formattedBody(String(markdown.processSync(content))).html;
}
