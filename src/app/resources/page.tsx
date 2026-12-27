import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import PageHero from "@/components/PageHero";
import ResourceCard from "@/components/ResourceCard";
import CTASection from "@/components/CTASection";
import { resources } from "@/data/resources";
import { requestHrefFor } from "@/data/leads";
import { IMG } from "@/data/site";

export const metadata: Metadata = pageMetadata({
  title: "Property Guides & Free Tools for Tamil Nadu",
  description:
    "Free property tools and guides for Tamil Nadu: STAR 3.0 online registration, Sub-Registrar Offices, EC, Patta and Chitta, a stamp duty calculator and a land area converter.",
  path: "/resources",
});

/** Shown first, in this order; any other resource follows. */
const FIRST = [
  "star-3-online-property-registration-tamil-nadu",
  "sub-registrar-office-sro-information-tamil-nadu",
  "ec-patta-chitta-gv",
  "stamp-duty-registration-fee-calculator",
  "land-measurement-conversion",
];

const rank = (slug: string) => (FIRST.includes(slug) ? FIRST.indexOf(slug) : FIRST.length);

export default function ResourcesPage() {
  const ordered = [...resources].sort((a, b) => rank(a.slug) - rank(b.slug));

  return (
    <>
      <PageHero
        title="Resources"
        subtitle="Free guides and tools for registering, checking and measuring property in Tamil Nadu."
        image={`${IMG}/Sub-Registrar-Office-SRO-Information.jpeg`}
      />
      <section className="section">
        <div className="container-px">
          <h2 className="sr-only">Guides and tools</h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
            {ordered.map((r) => (
              <ResourceCard key={r.slug} title={r.title} href={`/resources/${r.slug}`} image={r.image} text={r.card} />
            ))}
          </div>
        </div>
      </section>
      <CTASection request={requestHrefFor("/resources")} />
    </>
  );
}
