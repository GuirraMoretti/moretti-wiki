import { Github, Linkedin, Mail } from "lucide-react";
import type { Dictionary } from "@/lib/i18n/dictionaries";

interface SiteFooterProps {
  dictionary: Dictionary;
  email: string;
  linkedinUrl: string;
  githubUrl: string;
}

export function SiteFooter({
  dictionary,
  email,
  linkedinUrl,
  githubUrl,
}: SiteFooterProps) {
  const currentYear = new Date().getFullYear();

  const socialLinks = [
    {
      key: "email" as const,
      href: `mailto:${email}`,
      Icon: Mail,
      external: false,
    },
    {
      key: "linkedin" as const,
      href: linkedinUrl,
      Icon: Linkedin,
      external: true,
    },
    {
      key: "github" as const,
      href: githubUrl,
      Icon: Github,
      external: true,
    },
  ];

  return (
    <footer className="mt-auto border-t border-[var(--color-border)] bg-[var(--color-bg)]">
      <div className="mx-auto flex max-w-[1200px] flex-col items-center justify-between gap-4 px-6 py-9 text-sm text-[var(--color-muted)] sm:flex-row sm:px-12">
        <p>
          © {currentYear} {dictionary.footer.rights}
        </p>

        <div className="flex items-center gap-4">
          {socialLinks.map(({ key, href, Icon, external }) => (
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
