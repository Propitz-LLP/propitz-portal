import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import { notFound } from "next/navigation";
import PageHero from "@/components/PageHero";
import Reveal from "@/components/Reveal";
import ArticleCTA from "@/components/ArticleCTA";
import LandConverter from "@/components/LandConverter";
import RegistrationFeeCalculator from "@/components/RegistrationFeeCalculator";
import CTASection from "@/components/CTASection";
import RegistrationMethods from "@/components/RegistrationMethods";
import { resources, getResource, type Source } from "@/data/resources";
import { requestHrefFor } from "@/data/leads";
import { IMG } from "@/data/site";
import { CANONICAL_URL } from "@/lib/siteUrl";
import { saleDeedRatesOn } from "@/data/registrationRates";

// Re-rendered daily, so a fee change entered ahead of its start date in
// data/registrationRates.ts goes live on that date without a redeploy.
export const revalidate = 86400;

export function generateStaticParams() {
  return resources.map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const r = getResource(slug);
  if (!r) return { title: "Resource" };
  return pageMetadata({
    title: r.seoTitle,
    description: r.seoDescription,
    path: `/resources/${r.slug}`,
    image: r.image,
    article: r.reviewed ? { modified: r.reviewed } : undefined,
  });
}

/** "2026-12-27" as "27 December 2026". */
const longDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

function SourceList({ items }: { items: Source[] }) {
  return (
    <ul className="mt-2 space-y-1.5">
      {items.map((s) => (
        <li key={s.href}>
          <a href={s.href} target="_blank" rel="noopener noreferrer" className="text-brand underline underline-offset-2 [overflow-wrap:anywhere] hover:text-brand-dark">
            {s.label}
          </a>
        </li>
      ))}
    </ul>
  );
}

export default async function ResourcePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const resource = getResource(slug);
  if (!resource) notFound();

  // Only a guide with a review date is presented as an article; the tools
  // are not articles. No datePublished: only the review date is recorded.
  const url = `${CANONICAL_URL}/resources/${resource.slug}`;
  const publisher = {
    "@type": "Organization",
    name: "PropITZ",
    url: CANONICAL_URL,
    logo: { "@type": "ImageObject", url: `${IMG}/logo.png` },
  };
  const articleJsonLd = resource.reviewed && {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: resource.title,
    description: resource.seoDescription,
    image: [resource.image],
    dateModified: resource.reviewed,
    inLanguage: "en-IN",
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    author: publisher,
    publisher,
  };

  return (
    <>
      {articleJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd).replace(/</g, "\\u003c") }}
        />
      )}
      <PageHero
        title={resource.title}
        subtitle={resource.hero}
        image={resource.image}
        crumb={resource.title}
        parent={{ label: "Resources", href: "/resources" }}
      />

      <section className="section">
        <div className="container-px grid gap-12 lg:grid-cols-[1fr_18rem]">
          <div className="min-w-0">
          {resource.reviewed && (
            <p className="mb-8 text-sm text-muted">
              Content reviewed on <time dateTime={resource.reviewed}>{longDate(resource.reviewed)}</time>
              {resource.sources && (
                <>
                  {" · "}
                  <a href="#sources" className="text-brand underline underline-offset-2 hover:text-brand-dark">
                    See the sources
                  </a>
                </>
              )}
            </p>
          )}
          {/* the reference page doubles as the tool people searched for */}
          {resource.slug === "land-measurement-conversion" && (
            <div className="mb-10">
              <LandConverter />
            </div>
          )}
          {resource.slug === "stamp-duty-registration-fee-calculator" && (
            <div className="mb-10">
              <RegistrationFeeCalculator rates={saleDeedRatesOn()} />
            </div>
          )}
          <div className="prose-content max-w-none">
            {resource.sections.map((s, i) => (
              <Reveal key={s.heading} delay={Math.min(i, 2) * 80}>
                <h2>{s.heading}</h2>
                {s.body.map((p, j) => (
                  <p key={j}>{p}</p>
                ))}
                {s.list && !s.ordered && (
                  <ul>
                    {s.list.map((li) => (
                      <li key={li}>{li}</li>
                    ))}
                  </ul>
                )}
                {s.list && s.ordered && (
                  <ol className="steps">
                    {s.list.map((li) => (
                      <li key={li}>{li}</li>
                    ))}
                  </ol>
                )}
                {s.methods && <RegistrationMethods methods={s.methods} />}
                {s.after?.map((p) => (
                  <p key={p}>{p}</p>
                ))}
                {s.link && (
                  <p>
                    <Link href={s.link.href} className="font-semibold text-brand underline underline-offset-4 hover:text-brand-dark">
                      {s.link.label}
                    </Link>
                  </p>
                )}
                {s.basis && (
                  <p className="basis">
                    Source: {s.basis}. <a href="#sources">See links</a>
                  </p>
                )}
              </Reveal>
            ))}
          </div>
          {resource.sources && (
            <div id="sources" className="mt-10 scroll-mt-24 rounded-2xl bg-brand-50 p-5 text-sm text-body ring-1 ring-brand-100">
              <h2 className="font-sans text-sm font-semibold text-ink">Official sources</h2>
              <SourceList items={resource.sources.official} />
              {resource.sources.reported && (
                <>
                  <h3 className="mt-4 font-sans text-sm font-semibold text-ink">
                    Reported, official text not found
                  </h3>
                  <SourceList items={resource.sources.reported} />
                </>
              )}
              <p className="mt-3">
                {resource.reviewed && <>Checked on {longDate(resource.reviewed)}. </>}PropITZ is a private company, not a government service.
              </p>
            </div>
          )}
          {/* outside prose-content, whose paragraph and list styles would leak in */}
          <ArticleCTA slug={resource.slug} />
          </div>

          <aside className="lg:sticky lg:top-28 lg:self-start">
            <div className="card p-6">
              <h2 className="text-lg text-ink">More references</h2>
              <ul className="mt-4 space-y-1">
                {resources.map((r) => (
                  <li key={r.slug}>
                    <Link
                      href={`/resources/${r.slug}`}
                      className={`block rounded-xl px-4 py-2.5 text-sm transition-colors ${
                        r.slug === resource.slug
                          ? "bg-brand text-white"
                          : "text-body hover:bg-brand-50 hover:text-brand"
                      }`}
                    >
                      {r.title}
                    </Link>
                  </li>
                ))}
              </ul>
              <Link href="/resources" className="mt-3 block px-4 text-sm font-semibold text-brand hover:text-brand-dark">
                All resources
              </Link>
            </div>
          </aside>
        </div>
      </section>

      <CTASection request={requestHrefFor(`/resources/${resource.slug}`)} />
    </>
  );
}
