"use client";

import { Download, Printer } from "lucide-react";

interface CvPrintButtonProps {
  cvPdfUrl: string | null;
  downloadLabel: string;
  printLabel: string;
}

export function CvPrintButton({
  cvPdfUrl,
  downloadLabel,
  printLabel,
}: CvPrintButtonProps) {
  if (cvPdfUrl) {
    return (
      <a
        href={cvPdfUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 bg-[var(--color-primary)] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[var(--color-primary-hover)] print:hidden"
      >
        <Download className="h-4 w-4" aria-hidden="true" />
        <span>{downloadLabel}</span>
      </a>
    );
  }

  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex items-center gap-2 bg-[var(--color-primary)] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[var(--color-primary-hover)] print:hidden"
    >
      <Printer className="h-4 w-4" aria-hidden="true" />
      <span>{printLabel}</span>
    </button>
  );
}
