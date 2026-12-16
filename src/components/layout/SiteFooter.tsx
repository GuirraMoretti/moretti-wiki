import { Calendar, Github, GraduationCap, Linkedin, Mail } from "lucide-react";
import type { Dictionary } from "@/lib/i18n/dictionaries";

interface SiteFooterProps {
  dictionary: Dictionary;
  email: string;
  calendarUrl?: string;
  linkedinUrl: string;
  githubUrl: string;
  orcidUrl?: string;
  scholarUrl?: string;
}

export function SiteFooter({
  dictionary,
  email,
  calendarUrl,
  linkedinUrl,
  githubUrl,
  orcidUrl,
  scholarUrl,
}: SiteFooterProps) {
  const currentYear = new Date().getFullYear();

  const socialLinks = [
    {
      label: dictionary.footer.email,
      href: `mailto:${email}`,
      Icon: Mail,
      external: false,
    },
    ...(calendarUrl
      ? [
          {
            label: dictionary.footer.scheduleChat,
            href: calendarUrl,
            Icon: Calendar,
            external: true,
          },
        ]
      : []),
    {
      label: dictionary.footer.linkedin,
      href: linkedinUrl,
      Icon: Linkedin,
      external: true,
    },
    {
      label: dictionary.footer.github,
      href: githubUrl,
      Icon: Github,
      external: true,
    },
    ...(orcidUrl
      ? [
          {
            label: "ORCID",
            href: orcidUrl,
            Icon: GraduationCap,
            external: true,
          },
        ]
      : []),
    ...(scholarUrl
      ? [
          {
            label: "Google Scholar",
            href: scholarUrl,
            Icon: GraduationCap,
            external: true,
          },
        ]
      : []),
  ];

  return (
    <footer className="mt-auto border-t border-[var(--color-border)] bg-[var(--color-bg)]">
      <div className="mx-auto flex max-w-[1200px] flex-col items-center justify-between gap-4 px-6 py-9 text-sm text-[var(--color-muted)] sm:flex-row sm:px-12">
        <p>
          © {currentYear} {dictionary.footer.rights}
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4">
          {socialLinks.map(({ label, href, Icon, external }) => (
            <a
              key={label}
              href={href}
              target={external ? "_blank" : undefined}
              rel={external ? "noopener noreferrer" : undefined}
              className="inline-flex items-center gap-1.5 text-[var(--color-muted)] hover:text-[var(--color-primary)] transition-colors"
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span>{label}</span>
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}
