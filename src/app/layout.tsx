import type { Metadata } from "next";
import { CANONICAL_URL } from "@/lib/siteUrl";
import localFont from "next/font/local";
import "./globals.css";
import Header from "@/components/Header";
import { RegionProvider } from "@/components/RegionProvider";
import Footer from "@/components/Footer";
import FloatingButtons from "@/components/FloatingButtons";
import CampaignCapture from "@/components/CampaignCapture";
import { site } from "@/data/site";

/*
 * Fonts are files in ./fonts (SIL Open Font License; see fonts/LICENSES.txt),
 * not next/font/google. Turbopack's Google-font step fails some builds when
 * Google answers with /l/font?kit=… URLs ("next/font/google queries have
 * exactly one entry", vercel/next.js#99114); local files never fetch at build.
 * Same families and subsets as before; the variable fonts cover every weight
 * the site uses. The CSS variable names are unchanged (see globals.css).
 * next/font/local names each font family after its const, hence the names.
 */
const newsreader = localFont({
  src: [
    { path: "./fonts/newsreader-latin-wght-normal.woff2", weight: "200 800", style: "normal" },
    { path: "./fonts/newsreader-latin-wght-italic.woff2", weight: "200 800", style: "italic" },
  ],
  variable: "--font-serif",
  display: "swap",
});

const plusJakartaSans = localFont({
  src: "./fonts/plus-jakarta-sans-latin-wght-normal.woff2",
  weight: "200 800",
  variable: "--font-sans-pj",
  display: "swap",
});

/* Tamil pairs with the sans across the bilingual labels; Latin letters in
   them fall back to the sans (globals.css: --font-tamil). */
const anekTamil = localFont({
  src: "./fonts/anek-tamil-tamil-wght-normal.woff2",
  weight: "100 800",
  variable: "--font-tamil-anek",
  display: "swap",
});

const ibmPlexMono = localFont({
  src: [
    { path: "./fonts/ibm-plex-mono-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "./fonts/ibm-plex-mono-latin-500-normal.woff2", weight: "500", style: "normal" },
  ],
  variable: "--font-mono-plex",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(CANONICAL_URL),
  title: {
    default: "PropITZ — Property Registration, Verification & Documents in Tamil Nadu",
    template: "%s — PropITZ",
  },
  description:
    "Register, verify and document property in Tamil Nadu with PropITZ: the right Sub-Registrar Office, documents checked first, and independent professionals coordinated for you.",
  keywords: [
    "property facilitation",
    "property registration",
    "SRO Tamil Nadu",
    "property verification",
    "Chennai real estate",
    "PropITZ",
  ],
  openGraph: {
    title: "PropITZ — Property in Tamil Nadu, without the guesswork",
    description:
      "Online where it is faster, in person where it matters. Registration, verification, documents and verified listings across Tamil Nadu.",
    type: "website",
    url: "/",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`h-full ${newsreader.variable} ${plusJakartaSans.variable} ${anekTamil.variable} ${ibmPlexMono.variable}`}
    >
      <body className="flex min-h-full flex-col bg-[var(--color-bg)] antialiased">
        <RegionProvider>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
          <FloatingButtons whatsapp={site.whatsapp} />
          <CampaignCapture />
        </RegionProvider>
      </body>
    </html>
  );
}
