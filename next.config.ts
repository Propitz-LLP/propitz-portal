import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Site media is served from Supabase Storage (see `IMG` in src/data/site.ts).
    // `unoptimized` lets the browser load images directly, so the app runs
    // anywhere without an image-optimization backend.
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "vkrlvjnsunciemrxtlfs.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
      { protocol: "https", hostname: "cdn-icons-png.flaticon.com" },
    ],
  },
  /**
   * Only the live site may be indexed. Vercel adds this header to its own
   * preview addresses, but not to a custom staging domain. robots.txt stays
   * open on purpose: a crawler must fetch a page to see that it is noindex.
   */
  async headers() {
    if (!process.env.VERCEL_ENV || process.env.VERCEL_ENV === "production") return [];
    return [{ source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] }];
  },
  async redirects() {
    return [
      // Service pages that were once at the site root (SEO cleanup, Sept 2026).
      {
        source: "/transactional-structuring-support",
        destination: "/services/transactional-structuring-support",
        // 301 rather than Next's default 308: what the SEO brief asked for,
        // and every crawler and link checker understands it.
        statusCode: 301,
      },
      {
        source: "/professional-network-access",
        destination: "/services/professional-network-access",
        statusCode: 301,
      },
      // The careers page was briefly live at /work-with-us before it was
      // renamed to Join PropITZ (Sept 2026). Redirected rather than left
      // to 404: it was in one sitemap, and anyone who bookmarked it or
      // shared the link should still land on the page.
      {
        source: "/work-with-us",
        destination: "/join-propitz",
        statusCode: 301,
      },
    ];
  },
};

export default nextConfig;
