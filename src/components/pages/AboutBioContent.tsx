import type { ReactNode } from "react";

interface AboutBioContentProps {
  content: string;
}

const INLINE_TOKEN_RE =
  /(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\)|[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,})/g;

function isSafeHref(href: string): boolean {
  const trimmed = href.trim();
  if (trimmed.startsWith("/")) return true;
  try {
    const parsed = new URL(trimmed);
    return (
      parsed.protocol === "http:" ||
      parsed.protocol === "https:" ||
      parsed.protocol === "mailto:"
    );
  } catch {
    return false;
  }
}

function renderInline(text: string): ReactNode[] {
  const tokens = text.split(INLINE_TOKEN_RE);

  return tokens.map((token, index) => {
    if (token.startsWith("**") && token.endsWith("**") && token.length > 4) {
      return (
        <strong key={index} className="font-bold text-[var(--color-heading)]">
          {token.slice(2, -2)}
        </strong>
      );
    }

    const linkMatch = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (linkMatch) {
      const [, label, rawHref] = linkMatch;
      if (isSafeHref(rawHref)) {
        const isExternal = /^https?:\/\//i.test(rawHref.trim());
        return (
          <a
            key={index}
            href={rawHref.trim()}
            target={isExternal ? "_blank" : undefined}
            rel={isExternal ? "noopener noreferrer" : undefined}
            className="font-semibold text-[var(--color-primary)] underline underline-offset-2 hover:text-[var(--color-primary-hover)]"
          >
            {label}
          </a>
        );
      }
      return <span key={index}>{label}</span>;
    }

    if (/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(token)) {
      return (
        <a
          key={index}
          href={`mailto:${token}`}
          className="font-semibold text-[var(--color-primary)] underline underline-offset-2 hover:text-[var(--color-primary-hover)]"
        >
          {token}
        </a>
      );
    }

    return <span key={index}>{token}</span>;
  });
}

export function AboutBioContent({ content }: AboutBioContentProps) {
  const blocks = content
    .replace(/\r\n/g, "\n")
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean);

  return (
    <div className="max-w-[780px] space-y-5 text-[16px] leading-[1.78] text-[var(--color-text)]">
      {blocks.map((block, index) => {
        const headingMatch = block.match(/^#{2,3}\s+(.+)$/);
        if (headingMatch) {
          return (
            <h2
              key={index}
              className="pt-5 text-xl font-bold tracking-tight text-[var(--color-heading)]"
            >
              {renderInline(headingMatch[1].trim())}
            </h2>
          );
        }

        const lines = block.split("\n").map((line) => line.trim());
        const isBulletList =
          lines.length > 0 && lines.every((line) => /^[-*]\s+/.test(line));
        if (isBulletList) {
          return (
            <ul
              key={index}
              className="list-disc space-y-2 pl-5 text-[16px] leading-[1.75] text-[var(--color-text)]"
            >
              {lines.map((line, itemIdx) => (
                <li key={itemIdx}>{renderInline(line.replace(/^[-*]\s+/, ""))}</li>
              ))}
            </ul>
          );
        }

        return <p key={index}>{renderInline(lines.join(" "))}</p>;
      })}
    </div>
  );
}
