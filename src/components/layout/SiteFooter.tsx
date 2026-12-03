import { Github, Linkedin, Mail } from "lucide-react";
import type { Dictionary } from "@/lib/i18n/dictionaries";

interface SiteFooterProps {
  dictionary: Dictionary;
}

const SOCIAL_LINKS = [
  {
    key: "email" as const,
    href: "mailto:guilherme.morettti@gmail.com",
    Icon: Mail,
    external: false,
  },
  {
    key: "linkedin" as const,
    href: "https://www.linkedin.com/in/guimoretti",
    Icon: Linkedin,
    external: true,
  },
  {
    key: "github" as const,
    href: "https://github.com/GuirraMoretti",
    Icon: Github,
    external: true,
  },
];

export function SiteFooter({ dictionary }: SiteFooterProps) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t border-[var(--color-border)] bg-[var(--color-bg)]">
      <div className="mx-auto flex max-w-[1200px] flex-col items-center justify-between gap-4 px-6 py-9 text-sm text-[var(--color-muted)] sm:flex-row sm:px-12">
        <p>
          © {currentYear} {dictionary.footer.rights}
        </p>

        <div className="flex items-center gap-4">
          {SOCIAL_LINKS.map(({ key, href, Icon, external }) => (
            <a
              key={key}
              href={href}
              target={external ? "_blank" : undefined}
              rel={external ? "noopener noreferrer" : undefined}
              className="inline-flex items-center gap-1.5 text-[var(--color-muted)] hover:text-[var(--color-primary)] transition-colors"
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span>{dictionary.footer[key]}</span>
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}
