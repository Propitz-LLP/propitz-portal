import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { resourceCards } from "@/data/site";
import { publishedPosts as posts } from "@/data/blog";
import FAQ from "@/components/FAQ";
import CTASection from "@/components/CTASection";
import IntentHero from "@/components/home/IntentHero";
import TrustStrip from "@/components/home/TrustStrip";
import StarExplainer from "@/components/home/StarExplainer";
import Phygital from "@/components/home/Phygital";
import ServicesGrid from "@/components/home/ServicesGrid";
import MarketplaceTeaser from "@/components/home/MarketplaceTeaser";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

// The marketplace teaser reads live listings; saving a listing also
// revalidates "/" straight away (see account/listings/actions.ts).
export const revalidate = 300;

function ArrowUpRight({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M7 17L17 7M8 7h9v9" />
    </svg>
  );
}

/**
 * Homepage, in the order a visitor needs it: what do you need, what STAR 3.0
 * changed about registration, the services that answer it, why PropITZ, the marketplace, free tools, articles, FAQs,
 * then the final call to action.
 *
 * Removed pre-launch because each repeated something already above it: the
 * About block with mission, vision and a second stats row; a second "Our
 * Services" grid; the "Who We Are" tabs; and "Our Commitment" with its
 * decorative banner. The components and their data are still in the repo.
 */
export default function Home() {
  return (
    <>
      {/* hero, "What do you need help with?" and the registration walkthrough */}
      <IntentHero />

      {/* the registration system those steps refer to */}
      <StarExplainer />

      {/* most-used services */}
      <ServicesGrid />

      {/* why PropITZ: the phygital model, then the numbers behind it */}
      <Phygital />
      <TrustStrip />

      <MarketplaceTeaser />

      {/* free tools */}
      <section className="dark-grid mt-6 rounded-[40px] py-14 sm:mt-8 sm:py-20">
        <div className="container-px">
          <div className="text-center">
            <span className="chip-plain text-white">Free tools</span>
            <h2 className="mx-auto mt-5 max-w-3xl text-4xl leading-tight text-white sm:text-5xl">
              Work out the basics before you call anyone
            </h2>
          </div>
          <div className="mt-10 grid gap-5 sm:mt-12 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
            {resourceCards.map((r) => (
              <Link key={r.title} href={r.href} className="group relative flex min-h-[260px] sm:min-h-[360px] flex-col justify-end overflow-hidden rounded-3xl p-6">
                <Image src={r.image} alt="" fill className="object-cover transition-transform duration-500 group-hover:scale-105" unoptimized />
                <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-transparent" aria-hidden />
                <h3 className="relative text-xl leading-snug text-white">{r.title}</h3>
              </Link>
            ))}
          </div>
          <p className="mt-10 text-center text-slate-300">
            Not sure where to start?{" "}
            <Link href="/contact-us" className="font-semibold text-brand-light underline underline-offset-4">
              Tell us what you need
            </Link>
          </p>
        </div>
      </section>

      {/*
        Customer stories are removed until PropITZ has genuine testimonials
        and photos from customers who have agreed to be quoted.
      */}

      {/* insights, shown only while there are published articles */}
      {posts.length > 0 && (
      <section className="section">
        <div className="container-px">
          <div className="mb-8 flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <span className="chip-plain">Insights</span>
              <h2 className="mt-4 text-4xl leading-tight sm:text-5xl">From our desk</h2>
            </div>
            <Link href="/blog" className="btn-dark pr-3">
              View all articles
              <span className="btn-arrow bg-white/15">
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </Link>
          </div>
          <div className="grid gap-8 md:grid-cols-3">
            {posts.slice(0, 3).map((p) => (
              <article key={p.slug}>
                <Link href={`/blog/${p.slug}`} className="group block">
                  <div className="relative h-56 overflow-hidden rounded-3xl">
                    <Image src={p.image} alt={p.title} fill className="object-cover transition-transform duration-500 group-hover:scale-105" unoptimized />
                  </div>
                  <h3 className="mt-4 text-xl leading-snug transition-colors group-hover:text-brand">{p.title}</h3>
                  <div className="mt-4 border-t border-line pt-3">
                    <span className="inline-flex items-center gap-2 text-sm font-semibold text-ink">
                      Read the article
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </div>
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>
      )}

      {/* FAQ */}
      <section className="section pt-0">
        <div className="container-px grid gap-8 lg:grid-cols-[1fr_1.3fr] lg:gap-12 lg:items-start">
          <div>
            <span className="chip-plain">FAQs</span>
            <h2 className="mt-4 max-w-sm text-4xl leading-tight sm:text-5xl">Frequently asked questions</h2>
            <p className="mt-4 max-w-sm leading-relaxed text-body">
              Short answers to what people ask us most before they start.
            </p>
          </div>
          <FAQ />
        </div>
      </section>

      <CTASection />

      {/* Recruitment gets one quiet line above the footer, deliberately.
          A full careers section here would interrupt the customer journey
          the rest of the page exists to serve. */}
      <section className="border-t border-line bg-bg-alt">
        <div className="container-px flex flex-col items-center justify-center gap-x-3 gap-y-2 py-6 text-center sm:flex-row">
          <p className="text-[14.5px] leading-relaxed text-body">
            <span className="font-semibold text-ink">Join PropITZ</span> — we are
            building our team and professional network across Tamil Nadu.
          </p>
          <Link
            href="/join-propitz"
            className="inline-flex shrink-0 items-center gap-1.5 text-[14.5px] font-semibold text-brand underline-offset-4 hover:underline"
          >
            Explore opportunities
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </>
  );
}
