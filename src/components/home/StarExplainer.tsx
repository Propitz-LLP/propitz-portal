import Link from "next/link";
import { starExplainer as star } from "@/data/home";

/**
 * What STAR 3.0 is, straight after the registration steps that mention it.
 * The short version only; the guide it links to has the detail and sources.
 */
export default function StarExplainer() {
  return (
    <section className="container-px pt-12 sm:pt-16">
      <div className="grid gap-7 rounded-3xl bg-brand-50 p-6 ring-1 ring-brand-100 sm:p-9 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:gap-12">
        <div>
          <span className="kicker mb-3.5">Registration update</span>
          <h2 className="text-[clamp(28px,3.5vw,40px)] leading-[1.14]">What is STAR 3.0?</h2>
          <p className="mt-3.5 text-[17px] leading-[1.6] text-body">{star.summary}</p>
          <Link href={star.href} className="btn-primary mt-6 !px-5 !py-3 !text-sm">
            Read the STAR 3.0 guide
          </Link>
        </div>

        <ul className="flex flex-col gap-3">
          {star.points.map((p) => (
            <li key={p.title} className="rounded-[20px] border border-line bg-surface px-5 py-4">
              <p className="text-base font-bold leading-[1.3] text-ink">{p.title}</p>
              <p className="mt-1.5 text-sm leading-[1.5] text-body">{p.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
