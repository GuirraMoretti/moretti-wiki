import type { NextConfig } from "next";

const securityHeaders = [
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  {
    key: "X-Content-Type-Options",
    value: "nosniff",
  },
  {
    key: "X-Frame-Options",
    value: "SAMEORIGIN",
  },
  {
    key: "Referrer-Policy",
    value: "strict-origin-when-cross-origin",
  },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
    ];
  },
  async redirects() {
    // The site is English-only with no locale prefix: old /en, /pt and /es
    // links (sitemaps, signatures, shared posts) move permanently to the
    // unprefixed path, keeping the rest of the path and the query string.
    return [
      { source: "/:lang(en|pt|es)", destination: "/", permanent: true },
      {
        source: "/:lang(en|pt|es)/:path*",
        destination: "/:path*",
        permanent: true,
      },
    ];
  },
  async rewrites() {
    return {
      // Serve the unprefixed public URLs from the existing [locale] routes.
      // Explicit list, so /admin, /api, /agenda, /resume.pdf, /sitemap.xml
      // and /robots.txt are never rewritten.
      beforeFiles: [
        { source: "/", destination: "/en" },
        {
          source: "/:section(about|blog|cv|news|notes|projects|research)",
          destination: "/en/:section",
        },
        {
          source: "/:section(blog|notes)/:slug",
          destination: "/en/:section/:slug",
        },
      ],
      afterFiles: [
        {
          source: "/favicon.ico",
          // Keep in sync with SITE_ICON_PATH in src/lib/seo.ts.
          destination: "/api/assets/signature/photo.jpg",
        },
      ],
      fallback: [],
    };
  },
  experimental: {
    serverActions: {
      bodySizeLimit: "12mb",
    },
  },
};

export default nextConfig;
