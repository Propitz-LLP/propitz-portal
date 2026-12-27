import type { Metadata } from "next";

/**
 * Metadata for one public page: its title and description, plus a canonical
 * URL and OpenGraph block of its own. Without the OpenGraph block every page
 * inherits the root layout's, so shares of any page preview as the homepage.
 *
 * `path` is site-relative ("/about-us"); `metadataBase` in the root layout
 * turns it into an absolute URL.
 */
export function pageMetadata({
  title,
  description,
  path,
  image,
  article,
}: {
  title: string;
  description: string;
  path: string;
  /** Preview image for shares of this page. */
  image?: string;
  /** Marks the page as an article, last reviewed on this date (YYYY-MM-DD). */
  article?: { modified: string };
}): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      // The layout's "%s — PropITZ" template only applies to <title>.
      title: `${title} — PropITZ`,
      description,
      url: path,
      siteName: "PropITZ",
      ...(image ? { images: [{ url: image }] } : {}),
      ...(article
        ? { type: "article" as const, modifiedTime: article.modified }
        : { type: "website" as const }),
    },
  };
}
