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
import { resources, getResource } from "@/data/resources";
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
  });
}

export default async function ResourcePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const resource = getResource(slug);
  if (!resource) notFound();

  return (
    <>
      <PageHero title={resource.title} subtitle={resource.hero} image={resource.image} crumb={resource.title} />

      <section className="section">
        <div className="container-px grid gap-12 lg:grid-cols-[1fr_18rem]">
          <div>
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
                {s.list && (
                  <ul>
                    {s.list.map((li) => (
                      <li key={li}>{li}</li>
                    ))}
                  </ul>
                )}
              </Reveal>
            ))}
          </div>
          {resource.sources && (
            <div className="mt-10 rounded-2xl bg-brand-50 p-5 text-sm text-body ring-1 ring-brand-100">
              <p className="font-semibold text-ink">Official sources</p>
              <ul className="mt-2 space-y-1.5">
                {resource.sources.items.map((s) => (
                  <li key={s.href}>
                    <a href={s.href} target="_blank" rel="noopener noreferrer" className="text-brand underline underline-offset-2 hover:text-brand-dark">
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
              <p className="mt-3">Checked on {resource.sources.checked}. PropITZ is a private company, not a government service.</p>
            </div>
          )}
          {/* outside prose-content, whose paragraph and list styles would leak in */}
          <ArticleCTA slug={resource.slug} />
          </div>

          <aside className="lg:sticky lg:top-28 lg:self-start">
            <div className="card p-6">
              <h3 className="text-lg text-ink">More references</h3>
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
            </div>
          </aside>
        </div>
      </section>

      <CTASection />
    </>
  );
}
