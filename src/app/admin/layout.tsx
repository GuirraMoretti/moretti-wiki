import type { Metadata } from "next";
import type { ReactNode } from "react";
import {
  Playfair_Display,
  Source_Sans_3,
  Source_Serif_4,
} from "next/font/google";
import { SITE_ICON_PATH } from "@/lib/seo";
import "../globals.css";

const sourceSans = Source_Sans_3({
  subsets: ["latin"],
  weight: ["300", "400", "600", "700", "900"],
  variable: "--font-source-sans",
  display: "swap",
});

const playfairDisplay = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
  variable: "--font-playfair",
  display: "swap",
});

const sourceSerif = Source_Serif_4({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-source-serif",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Admin | Guilherme Moretti",
    template: "%s | Admin",
  },
  icons: {
    icon: [{ url: SITE_ICON_PATH }],
    shortcut: [SITE_ICON_PATH],
    apple: [{ url: SITE_ICON_PATH }],
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminRootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${sourceSans.variable} ${playfairDisplay.variable} ${sourceSerif.variable}`}
    >
      <body className="bg-[var(--color-surface)] text-[var(--color-text)]">
        {children}
      </body>
    </html>
  );
}
