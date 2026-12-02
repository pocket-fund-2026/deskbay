import Link from "next/link";
import { AREAS, CAFES, FACTORS, cafesByArea } from "@/lib/cafes";
import { COLLECTIONS, collectionCount } from "@/lib/collections";
import type { Metadata } from "next";
import Logo, { Wordmark } from "@/components/Logo";
import Footer from "@/components/Footer";
import Reveal from "@/components/Reveal";
import ThemeToggle from "@/components/ThemeToggle";
import StaggerLines from "@/components/StaggerLines";
import CafeSceneLoader from "@/components/CafeSceneLoader";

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

export default function HomePage() {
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

      <div className="mx-auto w-full max-w-5xl flex-1 px-6 sm:px-12">
        <section className="grid items-center gap-6 py-10 lg:grid-cols-[1.1fr_0.9fr] lg:py-24">
          <div>
            <h1 className="font-display text-[clamp(2.4rem,5.2vw,4.1rem)] font-normal leading-[1.02] tracking-tight">
              <StaggerLines
                lines={[
                  "Mumbai cafes",
                  <span key="a">you can <em className="text-accent-text">actually</em></span>,
                  "work from.",
                ]}
              />
            </h1>
            <p className="mt-8 max-w-sm text-[17px] leading-relaxed text-paper/60">
              {SCORED} cafes graded on plugs, wifi, noise and seating across {Object.keys(AREAS).length} areas of Mumbai. Every finding cited.
            </p>
            <Link href="/mumbai" className="wa-btn wa-btn--solid mt-10 !px-6 !py-3">Open the map</Link>
          </div>
          <div className="relative h-[320px] sm:h-[400px] lg:h-[460px]">
            <CafeSceneLoader />
          </div>
        </section>

        <Reveal className="mt-20 max-w-xl sm:mt-28">
          <h2 className="sr-only">Best Mumbai cafes to work from, by what you need</h2>
          <ul>
            {COLLECTIONS.slice(0, 5).map((c) => (
              <li key={c.slug} className="border-t border-paper/10 last:border-b">
                <Link href={`/collections/${c.slug}`} className="group flex items-baseline justify-between gap-4 py-4">
                  <span className="font-display text-xl transition-colors group-hover:text-accent-text">{c.question}</span>
                  <span className="wa-mono text-paper/45">{collectionCount(c)}</span>
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/collections" className="wa-mono mt-5 inline-block text-paper/55 transition-colors hover:text-paper">All lists →</Link>
        </Reveal>

        <Reveal className="mt-20 max-w-xl sm:mt-28">
          <h2 className="wa-mono mb-4 text-paper/55">Highest scored</h2>
          <ol>
            {TOP.map((c) => (
              <li key={c.slug} className="border-t border-paper/10 last:border-b">
                <Link href={`/mumbai/${c.slug}`} className="group flex items-baseline justify-between gap-4 py-4">
                  <span className="font-display text-xl transition-colors group-hover:text-accent-text">
                    {c.name} <span className="wa-mono ml-2 text-paper/45">{c.neighborhood}</span>
                  </span>
                  <span className="font-display text-xl text-accent-text">{c.workability?.toFixed(1)}</span>
                </Link>
              </li>
            ))}
          </ol>
        </Reveal>

        <Reveal className="mt-20 max-w-xl sm:mt-28">
          <h2 className="wa-mono mb-4 text-paper/55">Questions</h2>
          <div>
            {FAQS.map((f) => (
              <details key={f.q} className="group border-t border-paper/10 last:border-b">
                <summary className="font-display cursor-pointer list-none py-4 text-xl transition-colors hover:text-accent-text [&::-webkit-details-marker]:hidden">{f.q}</summary>
                <p className="pb-5 pr-6 text-[15px] leading-relaxed text-paper/65">{f.a}</p>
              </details>
            ))}
          </div>
        </Reveal>

        <Reveal className="mb-28 mt-20 sm:mt-28">
          <p className="wa-mono flex flex-wrap gap-x-6 gap-y-2 text-paper/55">
            {Object.values(AREAS).map((a) => (
              <Link key={a.slug} href={`/mumbai?area=${a.slug}`} className="transition-colors hover:text-accent-text">{a.name}</Link>
            ))}
          </p>
        </Reveal>
      </div>

      <Footer />
    </main>
  );
}
