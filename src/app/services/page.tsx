import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import PageHero from "@/components/PageHero";
import ServiceCard from "@/components/ServiceCard";
import Reveal from "@/components/Reveal";
import CTASection from "@/components/CTASection";
import { services } from "@/data/services";
import { IMG } from "@/data/site";
import { STRESSED_ASSET_PATH, stressedAsset } from "@/data/stressedAssets";

export const metadata: Metadata = pageMetadata({
  title: "Property Services in Chennai & Tamil Nadu",
  description:
    "Eight property services in Tamil Nadu: registration, document checklists, verification, SRO help, advice, professional introductions, transaction structuring and negotiation.",
  path: "/services",
});

export default function ServicesPage() {
  return (
    <>
      <PageHero
        title="Our Services"
        subtitle="Eight services for registering, verifying and documenting property in Tamil Nadu. Pick the job you need done."
        image={`${IMG}/7.jpg`}
      />
      <section className="section">
        <div className="container-px">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((s, i) => (
              <Reveal key={s.slug} delay={(i % 3) * 100}>
                <ServiceCard service={s} />
              </Reveal>
            ))}
          </div>

          {/* Specialist advisory: separate from the eight, as in the menu and footer. */}
          <Link
            href={STRESSED_ASSET_PATH}
            className="mt-12 flex flex-col gap-4 rounded-3xl border border-line bg-surface p-7 shadow-[var(--shadow-card)] transition-colors hover:border-brand sm:flex-row sm:items-center sm:justify-between"
          >
            <span>
              <span className="block text-[11.5px] font-bold uppercase tracking-[0.08em] text-faint">Specialist advisory</span>
              <span className="mt-1 block text-2xl text-ink">{stressedAsset.title}</span>
              <span className="mt-1.5 block max-w-2xl leading-relaxed text-body">{stressedAsset.summary}</span>
            </span>
            <span className="shrink-0 font-semibold text-brand">{stressedAsset.cta} →</span>
          </Link>
        </div>
      </section>
      <CTASection />
    </>
  );
}
