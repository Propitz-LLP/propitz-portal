import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import PageHero from "@/components/PageHero";
import SectionHeading from "@/components/SectionHeading";
import Reveal from "@/components/Reveal";
import StressedAssetForm from "@/components/StressedAssetForm";
import { IMG } from "@/data/site";
import { STRESSED_ASSET_PATH, audiences, enquiry, scenarios, stressedAsset } from "@/data/stressedAssets";

/** The account pages' card: white, a fine outline and the site's card shadow. */
const CARD = "h-full rounded-3xl bg-surface p-6 shadow-[var(--shadow-card)] ring-1 ring-line sm:p-7";

const base = pageMetadata({
  title: stressedAsset.seoTitle,
  description: stressedAsset.seoDescription,
  path: STRESSED_ASSET_PATH,
});

// The copy gives the full title, so the site's "— PropITZ" suffix is skipped.
export const metadata: Metadata = {
  ...base,
  title: { absolute: stressedAsset.seoTitle },
  openGraph: { ...base.openGraph, title: stressedAsset.seoTitle },
};

/**
 * Stressed Asset Resolution. A static route, so it takes precedence over
 * the /services/[slug] template the eight property services use: this page
 * has its own layout and its own enquiry form.
 */
export default function StressedAssetResolutionPage() {
  return (
    <>
      <PageHero title={stressedAsset.title} subtitle={stressedAsset.tagline} image={`${IMG}/7.jpg`} />

      <section className="section">
        <div className="container-px">
          <div className="max-w-3xl space-y-4 text-[17px] leading-relaxed text-body">
            {stressedAsset.intro.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          <a href="#enquiry" className="btn-primary mt-8 justify-center px-7 py-3.5 text-[15px]">
            {stressedAsset.cta}
          </a>
        </div>
      </section>

      <section className="section bg-bg-alt">
        <div className="container-px">
          <SectionHeading align="left" title="How PropITZ can help" />
          <div className="mt-10 grid gap-5 sm:grid-cols-2">
            {audiences.map((a, i) => (
              <Reveal key={a.title} delay={(i % 2) * 100} className="h-full">
                <article className={CARD}>
                  <h3 className="text-xl text-ink">{a.title}</h3>
                  <p className="mt-3 leading-relaxed text-body">{a.body}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container-px">
          <SectionHeading align="left" title="Four situations where we can help" />
          <ol className="mt-10 grid gap-5 sm:grid-cols-2">
            {scenarios.map((s, i) => (
              <li key={s.title}>
                <Reveal delay={(i % 2) * 100} className="h-full">
                  <div className={CARD}>
                    <span className="font-mono text-sm font-semibold text-brand">{String(i + 1).padStart(2, "0")}</span>
                    <h3 className="mt-2 text-xl text-ink">{s.title}</h3>
                    <p className="mt-3 leading-relaxed text-body">{s.body}</p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="enquiry" className="section scroll-mt-24 bg-bg-alt">
        <div className="container-px grid gap-10 lg:grid-cols-[22rem_1fr]">
          <div>
            <h2 className="text-3xl text-ink">{enquiry.heading}</h2>
            <p className="mt-4 leading-relaxed text-body">{enquiry.body}</p>
          </div>
          <StressedAssetForm />
        </div>
      </section>
    </>
  );
}
