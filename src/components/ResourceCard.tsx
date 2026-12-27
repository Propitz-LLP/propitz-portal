import Link from "next/link";
import Image from "next/image";

/** A tool or guide as a photo card: the homepage tools and /resources. */
export default function ResourceCard({
  title,
  href,
  image,
  text,
}: {
  title: string;
  href: string;
  image: string;
  /** One or two lines on what it covers, shown under the title. */
  text?: string;
}) {
  return (
    <Link href={href} className="group relative flex min-h-[260px] flex-col justify-end overflow-hidden rounded-3xl p-6 sm:min-h-[360px]">
      <Image src={image} alt="" fill className="object-cover transition-transform duration-500 group-hover:scale-105" unoptimized />
      <div
        className={`absolute inset-0 bg-gradient-to-t from-ink to-transparent ${text ? "via-ink/75" : "via-ink/40"}`}
        aria-hidden
      />
      <h3 className="relative text-xl leading-snug text-white">{title}</h3>
      {text && <p className="relative mt-2 text-sm leading-relaxed text-slate-200">{text}</p>}
    </Link>
  );
}
