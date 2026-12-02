import Image from "next/image";
import Link from "next/link";
import { AREAS, CAFES, FACTORS, cafesByArea } from "@/lib/cafes";
import { COLLECTIONS, collectionCount } from "@/lib/collections";
import type { Metadata } from "next";
import Logo, { Wordmark } from "@/components/Logo";
import Footer from "@/components/Footer";
import Reveal from "@/components/Reveal";
import ThemeToggle from "@/components/ThemeToggle";
import areaPhotos from "@/data/areaPhotos.json";
import CafeSceneLoader from "@/components/CafeSceneLoader";

const AREA_PHOTOS = areaPhotos as Record<string, { url: string; alt: string }>;
const SITE = "https://bombaycafemap.com";
const SCORED_CAFES = CAFES.filter((c) => c.workability !== null).sort((a, b) => (b.workability ?? 0) - (a.workability ?? 0));
const SCORED = SCORED_CAFES.length;
const TOP = SCORED_CAFES.slice(0, 5);

// Answers are built from the data, so they can't drift from the pages they describe.
const PLUG_LIST = COLLECTIONS.find((c) => c.name === "Plug points");
const FAQS = [
  {
    q: "Which Mumbai cafe is best to work from?",
    a: `${TOP[0].name} in ${TOP[0].neighborhood} has the highest workability score on the map, ${TOP[0].workability?.toFixed(1)} out of 5. Scores are built from ${FACTORS.length} weighted factors, and every finding is cited on the cafe's own page.`,
  },
  {
    q: "How are cafes scored for working?",
    a: `Each cafe is graded on ${FACTORS.length} factors: ${FACTORS.map((f) => `${f.label.toLowerCase()} (${f.weight}%)`).join(", ")}. A cafe without enough published evidence is left unscored rather than guessed.`,
  },
  {
    q: "How many Mumbai cafes are covered?",
    a: `${CAFES.length} cafes are listed and ${SCORED} are fully scored, across ${Object.keys(AREAS).length} areas: ${Object.values(AREAS).map((a) => `${a.name} (${cafesByArea(a.slug).length})`).join(", ")}.`,
  },
  ...(PLUG_LIST
    ? [{ q: "Which Mumbai cafes have plug points?", a: `${collectionCount(PLUG_LIST)} cafes on the map are recorded as having plug points for laptops. The plug points list shows the evidence for each one.` }]
    : []),
];

const pageLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "CollectionPage",
      "@id": `${SITE}/#page`,
      url: SITE,
      name: "Bombay Cafe Map: Mumbai cafes you can actually work from",
      isPartOf: { "@id": `${SITE}/#website` },
      about: { "@type": "City", name: "Mumbai" },
      inLanguage: "en-IN",
      mainEntity: { "@id": `${SITE}/#top-cafes` },
    },
    {
      "@type": "ItemList",
      "@id": `${SITE}/#top-cafes`,
      name: "Highest-scoring Mumbai cafes to work from",
      itemListOrder: "https://schema.org/ItemListOrderDescending",
      itemListElement: TOP.map((c, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: c.name,
        url: `${SITE}/mumbai/${c.slug}`,
      })),
    },
  ],
};

const faqLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
};

export const metadata: Metadata = {
  // The root layout's title.template only applies to child segments, not to
  // a page in the same segment, so the homepage carries the brand itself.
  title: "Bombay Cafe Map: Mumbai cafes you can actually work from",
  description: `${SCORED} Mumbai cafes scored on plug points, wifi, noise and seating, so you know which ones will let you sit for three hours. Every finding cited.`,
  alternates: { canonical: "/" },
};

const WRAP = "mx-auto w-full max-w-5xl px-6 sm:px-12";
const H2 = "font-display text-[clamp(1.9rem,3.6vw,2.6rem)] font-normal leading-tight tracking-tight";

export default function HomePage() {
  const areas = Object.values(AREAS);
  const featured = areas.filter((a) => AREA_PHOTOS[a.slug]).slice(0, 3);
  const rest = areas.filter((a) => !featured.includes(a));
  return (
    <main className="relative flex min-h-dvh flex-col overflow-x-clip bg-ink text-paper">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(pageLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
      <header className="wa-rise flex items-center justify-between gap-4 px-6 py-6 sm:px-12">
        <div className="flex items-center gap-2 font-display text-[clamp(1.4rem,3vw,1.75rem)] leading-none tracking-tight">
          <Logo size={24} />
          <Wordmark />
        </div>
        <div className="flex items-center gap-5">
          <nav className="wa-mono hidden items-center gap-7 text-paper/65 sm:flex">
            <Link href="/collections" className="-my-2 py-2 transition-colors hover:text-paper">Lists</Link>
            <Link href="/blog" className="-my-2 py-2 transition-colors hover:text-paper">Blog</Link>
            <Link href="/mumbai" className="-my-2 py-2 transition-colors hover:text-paper">Map</Link>
          </nav>
          <ThemeToggle />
        </div>
      </header>

      {/* Hero. Plain CSS entrance (no JS gate), so the headline can never be stuck invisible. */}
      <section className={`${WRAP} grid items-center gap-6 py-10 lg:grid-cols-[1.1fr_0.9fr] lg:py-24`}>
        <div>
          <h1 className="font-display text-[clamp(2.4rem,5.2vw,4.1rem)] font-normal leading-[1.02] tracking-tight">
            {["Mumbai cafes", <span key="a">you can <em className="text-accent-text">actually</em></span>, "work from."].map((l, i) => (
              <span key={i} className="wa-fade block" style={{ animationDelay: `${i * 110}ms` }}>{l}</span>
            ))}
          </h1>
          <p className="wa-fade mt-8 max-w-sm text-[17px] leading-relaxed text-paper/65" style={{ animationDelay: "350ms" }}>
            {SCORED} cafes graded on plugs, wifi, noise and seating across {Object.keys(AREAS).length} areas of Mumbai. Every finding cited.
          </p>
          <div className="wa-fade mt-10 flex flex-wrap items-center gap-6" style={{ animationDelay: "450ms" }}>
            <Link href="/mumbai" className="wa-btn wa-btn--solid !px-6 !py-3">Open the map</Link>
            <Link href="/about" className="wa-mono text-paper/65 underline-offset-8 transition-colors hover:text-paper hover:underline">How we score</Link>
          </div>
        </div>
        <div className="relative h-[320px] sm:h-[400px] lg:h-[460px]">
          <CafeSceneLoader />
        </div>
      </section>

      {/* What do you need: a tinted band so the page has rhythm, not one long cream sheet. */}
      <section className="border-y border-paper/10 bg-paper/[0.035]">
        <Reveal className={`${WRAP} grid gap-10 py-20 md:grid-cols-[0.8fr_1.2fr] md:gap-16 sm:py-24`}>
          <div>
            <h2 className={H2}>What do you need today?</h2>
            <p className="mt-4 max-w-xs text-[15.5px] leading-relaxed text-paper/60">
              Pick the question you&apos;re actually asking. Every list is ranked on evidence, not star ratings.
            </p>
            <Link href="/collections" className="wa-mono mt-6 inline-block text-accent-text underline-offset-8 hover:underline">All lists →</Link>
          </div>
          <ul>
            {COLLECTIONS.slice(0, 5).map((c) => (
              <li key={c.slug} className="border-t border-paper/12 last:border-b">
                <Link href={`/collections/${c.slug}`} className="group flex items-baseline justify-between gap-4 py-5">
                  <span>
                    <span className="font-display block text-[22px] leading-snug transition-colors group-hover:text-accent-text">{c.question}</span>
                    <span className="wa-mono mt-1 block text-paper/50">{c.name}</span>
                  </span>
                  <span className="font-display text-2xl text-paper/45 transition-colors group-hover:text-accent-text">{collectionCount(c)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Reveal>
      </section>

      <section className={`${WRAP} py-20 sm:py-28`}>
        <Reveal className="grid gap-10 md:grid-cols-[0.8fr_1.2fr] md:gap-16">
          <div>
            <h2 className={H2}>Highest scored</h2>
            <p className="mt-4 max-w-xs text-[15.5px] leading-relaxed text-paper/60">
              Out of {SCORED}, these come out on top on power, wifi, seating, noise and whether they let you stay.
            </p>
          </div>
          <ol>
            {TOP.map((c, i) => (
              <li key={c.slug} className="border-t border-paper/12 last:border-b">
                <Link href={`/mumbai/${c.slug}`} className="group flex items-baseline gap-5 py-5">
                  <span className="wa-mono w-6 text-paper/40">{String(i + 1).padStart(2, "0")}</span>
                  <span className="min-w-0 flex-1">
                    <span className="font-display block text-[22px] leading-snug transition-colors group-hover:text-accent-text">{c.name}</span>
                    <span className="wa-mono mt-1 block text-paper/50">{c.neighborhood}</span>
                  </span>
                  <span className="font-display text-2xl text-accent-text">{c.workability?.toFixed(1)}</span>
                </Link>
              </li>
            ))}
          </ol>
        </Reveal>
      </section>

      {/* Neighbourhoods: three big photo tiles carry the warmth, the rest stay quiet. */}
      <section className={`${WRAP} pb-20 sm:pb-28`}>
        <Reveal>
          <div className="flex items-baseline justify-between gap-4">
            <h2 className={H2}>Find your neighbourhood</h2>
            <Link href="/mumbai" className="wa-mono text-accent-text underline-offset-8 hover:underline">Open the map →</Link>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            {featured.map((a) => {
              const photo = AREA_PHOTOS[a.slug];
              return (
                <Link key={a.slug} href={`/mumbai?area=${a.slug}`} className="group relative block aspect-[4/3] overflow-hidden rounded-2xl bg-roast">
                  {photo && (
                    <Image src={photo.url} alt={photo.alt} fill sizes="(max-width: 640px) 100vw, 50vw" className="object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.04]" />
                  )}
                  <span className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
                  <span className="absolute inset-x-0 bottom-0 p-6 text-white">
                    <span className="font-display block text-2xl">{a.name}</span>
                    <span className="wa-mono mt-1 block text-white/75">{cafesByArea(a.slug).length} cafes</span>
                  </span>
                </Link>
              );
            })}
          </div>
          <ul className="mt-8 flex flex-wrap gap-x-8 gap-y-3">
            {rest.map((a) => (
              <li key={a.slug}>
                <Link href={`/mumbai?area=${a.slug}`} className="font-display text-xl text-paper/70 transition-colors hover:text-accent-text">
                  {a.name} <span className="wa-mono ml-1 text-paper/40">{cafesByArea(a.slug).length}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Reveal>
      </section>

      <section className="border-t border-paper/10 bg-paper/[0.035]">
        <Reveal className={`${WRAP} grid gap-10 py-20 md:grid-cols-[0.8fr_1.2fr] md:gap-16 sm:py-24`}>
          <h2 className={H2}>Good to know</h2>
          <div>
            {FAQS.map((f) => (
              <details key={f.q} className="border-t border-paper/12 last:border-b">
                <summary className="font-display cursor-pointer list-none py-5 text-[20px] leading-snug transition-colors hover:text-accent-text [&::-webkit-details-marker]:hidden">{f.q}</summary>
                <p className="pb-6 pr-8 text-[15.5px] leading-relaxed text-paper/65">{f.a}</p>
              </details>
            ))}
          </div>
        </Reveal>
      </section>

      <Footer />
    </main>
  );
}
