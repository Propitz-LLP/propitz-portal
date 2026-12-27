import Link from "next/link";
import { STRESSED_ASSET_PATH, stressedAsset } from "@/data/stressedAssets";

/**
 * Specialist advisory, straight after the eight services. A full-width band
 * so it is not missed, with a smaller heading than the sections around it so
 * the eight core services stay first.
 */
export default function StressedAssetStrip() {
  const { home } = stressedAsset;
  return (
    <section className="border-y border-brand-100 bg-brand-50">
      <div className="container-px flex flex-col gap-6 py-9 sm:py-11 lg:flex-row lg:items-center lg:justify-between lg:gap-12">
        <div className="max-w-[68ch]">
          <span className="kicker mb-3">{stressedAsset.title}</span>
          <h2 className="text-[clamp(23px,2.6vw,30px)] leading-[1.2]">{home.heading}</h2>
          <p className="mt-3 text-base leading-[1.6] text-body">{home.text}</p>
        </div>
        <Link href={STRESSED_ASSET_PATH} className="btn-primary shrink-0 self-start !px-5 !py-3 !text-sm lg:self-center">
          {home.cta}
        </Link>
      </div>
    </section>
  );
}
