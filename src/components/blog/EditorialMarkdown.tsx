"use client";

import {
  isValidElement,
  useEffect,
  useState,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { X } from "lucide-react";
import {
  safeBlogImageSrc,
  safeBlogUrlTransform,
  slugifyHeadingText,
} from "@/lib/blog/reading-time";
import { CodeBlock } from "./CodeBlock";

interface EditorialMarkdownProps {
  content: string;
  dark?: boolean;
  copyLabel?: string;
  copiedLabel?: string;
  closeImageLabel?: string;
  clickToZoomLabel?: string;
}

function extractText(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(extractText).join("");
  }
  if (isValidElement<{ children?: ReactNode }>(node)) {
    return extractText(node.props.children);
  }
  return "";
}

export function EditorialMarkdown({
  content,
  dark = false,
  copyLabel = "Copy",
  copiedLabel = "Copied",
  closeImageLabel = "Close image preview",
  clickToZoomLabel = "Click image to zoom",
}: EditorialMarkdownProps) {
  const [zoomed, setZoomed] = useState<{ src: string; alt: string } | null>(
    null
  );

  useEffect(() => {
    if (!zoomed) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setZoomed(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [zoomed]);

  const seenSlugs = new Map<string, number>();
  const nextSlug = (rawText: string) => {
    const base = slugifyHeadingText(rawText) || "section";
    const count = (seenSlugs.get(base) ?? 0) + 1;
    seenSlugs.set(base, count);
    return count === 1 ? base : `${base}-${count}`;
  };

  return (
    <>
      <div className="min-w-0">
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          urlTransform={safeBlogUrlTransform}
          components={{
            h1: ({ children }) => {
              const id = nextSlug(extractText(children));
              return (
                <h2
                  id={id}
                  style={{ fontFamily: "var(--font-playfair), Georgia, serif" }}
                  className={`mt-12 mb-4 scroll-mt-10 text-[26px] font-bold leading-[1.28] sm:text-[30px] ${
                    dark ? "text-[#f0f0f0]" : "text-[#1a1a1a]"
                  }`}
                >
                  {children}
                </h2>
              );
            },
            h2: ({ children }) => {
              const id = nextSlug(extractText(children));
              return (
                <h2
                  id={id}
                  style={{ fontFamily: "var(--font-playfair), Georgia, serif" }}
                  className={`mt-12 mb-4 scroll-mt-10 text-[25px] font-bold leading-[1.3] sm:text-[30px] ${
                    dark ? "text-[#f0f0f0]" : "text-[#1a1a1a]"
                  }`}
                >
                  {children}
                </h2>
              );
            },
            h3: ({ children }) => {
              const id = nextSlug(extractText(children));
              return (
                <h3
                  id={id}
                  style={{ fontFamily: "var(--font-playfair), Georgia, serif" }}
                  className={`mt-9 mb-3 scroll-mt-10 text-[21px] font-bold leading-[1.35] sm:text-[23px] ${
                    dark ? "text-[#f0f0f0]" : "text-[#1a1a1a]"
                  }`}
                >
                  {children}
                </h3>
              );
            },
            p: ({ children, node }) => {
              // Avoid wrapping standalone images in <p> (prevents <figure> inside <p> hydration warning)
              const onlyImage =
                node?.children?.length === 1 &&
                node.children[0].type === "element" &&
                node.children[0].tagName === "img";
              if (onlyImage) {
                return <>{children}</>;
              }
              return <p className="mb-5 leading-[1.78]">{children}</p>;
            },
            strong: ({ children }) => (
              <strong
                className={`font-semibold ${
                  dark ? "text-[#f0f0f0]" : "text-[#1a1a1a]"
                }`}
              >
                {children}
              </strong>
            ),
            a: ({ href, children }) => {
              const safeHref = href ? safeBlogUrlTransform(href) : "";
              if (!safeHref) {
                return <span>{children}</span>;
              }
              const isExternal = /^https?:\/\//i.test(safeHref);
              return (
                <a
                  href={safeHref}
                  target={isExternal ? "_blank" : undefined}
                  rel={isExternal ? "noopener noreferrer" : undefined}
                  className="underline decoration-1 underline-offset-[3px] transition-opacity hover:opacity-75"
                >
                  {children}
                </a>
              );
            },
            blockquote: ({ children }) => (
              <blockquote
                style={{ fontFamily: "var(--font-playfair), Georgia, serif" }}
                className={`my-10 border-l-[3px] py-1.5 pl-6 text-[22px] italic leading-[1.45] sm:pl-7 sm:text-[26px] ${
                  dark
                    ? "border-[#4a4a4a] text-[#b8b8b8]"
                    : "border-[#1a1a1a] text-[#333333]"
                }`}
              >
                {children}
              </blockquote>
            ),
            ul: ({ children }) => (
              <ul className="mb-6 list-disc space-y-2 pl-6">{children}</ul>
            ),
            ol: ({ children }) => (
              <ol className="mb-6 list-decimal space-y-2 pl-6">{children}</ol>
            ),
            li: ({ children }) => <li className="leading-[1.72]">{children}</li>,
            hr: () => (
              <hr
                className={`my-10 border-0 border-t ${
                  dark ? "border-[#2c2c2c]" : "border-[#dddddd]"
                }`}
              />
            ),
            pre: ({ children }) => {
              if (
                isValidElement<{
                  className?: string;
                  children?: ReactNode;
                }>(children)
              ) {
                const className = children.props.className ?? "";
                const langMatch = /language-([a-zA-Z0-9_+-]+)/.exec(className);
                const codeStr = extractText(children.props.children);
                return (
                  <CodeBlock
                    code={codeStr}
                    language={langMatch?.[1]}
                    dark={dark}
                    copyLabel={copyLabel}
                    copiedLabel={copiedLabel}
                  />
                );
              }
              return (
                <CodeBlock
                  code={extractText(children)}
                  dark={dark}
                  copyLabel={copyLabel}
                  copiedLabel={copiedLabel}
                />
              );
            },
            code: ({ className, children, ...rest }: ComponentPropsWithoutRef<"code">) => {
              // Fenced code blocks are handled by `pre`; this handles inline `code`
              const isBlock = Boolean(className && className.includes("language-"));
              if (isBlock) {
                return (
                  <code className={className} {...rest}>
                    {children}
                  </code>
                );
              }
              return (
                <code
                  className={`rounded-[3px] border px-1.5 py-0.5 font-mono text-[0.82em] ${
                    dark
                      ? "border-[#2c2c2c] bg-[#1a1a1a] text-[#e2e8f0]"
                      : "border-[#e2e2dc] bg-[#f3f3ef] text-[#1a1a1a]"
                  }`}
                  {...rest}
                >
                  {children}
                </code>
              );
            },
            img: ({ src, alt }) => {
              const safeSrc = safeBlogImageSrc(
                typeof src === "string" ? src : undefined
              );
              if (!safeSrc) return null;
              const caption = (alt ?? "").trim();
              return (
                <figure className="my-9">
                  <button
                    type="button"
                    onClick={() => setZoomed({ src: safeSrc, alt: caption })}
                    aria-label={caption ? `${caption} — ${clickToZoomLabel}` : clickToZoomLabel}
                    className={`block w-full cursor-zoom-in overflow-hidden rounded border text-left transition-opacity hover:opacity-95 ${
                      dark
                        ? "border-[#333333] bg-[#1a1a1a]"
                        : "border-[#1a1a1a] bg-white"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={safeSrc}
                      alt={caption}
                      className="block h-auto w-full object-contain"
                    />
                  </button>
                  {caption && (
                    <figcaption
                      className={`mt-2.5 text-center font-sans text-[13px] leading-[1.5] ${
                        dark ? "text-[#777777]" : "text-[#888888]"
                      }`}
                    >
                      {caption}
                    </figcaption>
                  )}
                </figure>
              );
            },
            table: ({ children }) => (
              <div className="my-7 max-w-full overflow-x-auto">
                <table
                  className={`w-full border-collapse font-sans text-[14.5px] ${
                    dark ? "border-[#2c2c2c]" : "border-[#dddddd]"
                  }`}
                >
                  {children}
                </table>
              </div>
            ),
            th: ({ children }) => (
              <th
                className={`border px-3 py-2 text-left font-semibold ${
                  dark
                    ? "border-[#2c2c2c] bg-[#1a1a1a] text-[#f0f0f0]"
                    : "border-[#dddddd] bg-[#f3f3ef] text-[#1a1a1a]"
                }`}
              >
                {children}
              </th>
            ),
            td: ({ children }) => (
              <td
                className={`border px-3 py-2 align-top ${
                  dark ? "border-[#2c2c2c]" : "border-[#dddddd]"
                }`}
              >
                {children}
              </td>
            ),
          }}
        >
          {content}
        </ReactMarkdown>
      </div>

      {/* Click-to-Zoom Lightbox Modal */}
      {zoomed && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={zoomed.alt || closeImageLabel}
          onClick={(e) => {
            if (e.target === e.currentTarget) setZoomed(null);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 sm:p-8"
        >
          <div className="relative max-h-[90vh] w-full max-w-4xl overflow-auto rounded bg-white p-4 shadow-2xl sm:p-6">
            <button
              type="button"
              onClick={() => setZoomed(null)}
              aria-label={closeImageLabel}
              className="absolute right-3 top-3 inline-flex h-8 w-8 cursor-pointer items-center justify-center border border-slate-300 bg-white text-slate-700 hover:border-slate-900 hover:text-slate-900"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={zoomed.src}
              alt={zoomed.alt}
              className="mx-auto block max-h-[75vh] w-auto max-w-full object-contain"
            />
            {zoomed.alt && (
              <p className="mt-3 border-t border-slate-200 pt-2.5 text-center font-sans text-sm text-slate-600">
                {zoomed.alt}
              </p>
            )}
          </div>
        </div>
      )}
    </>
  );
}
