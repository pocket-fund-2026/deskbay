import Link from "next/link";
import { AREAS, CAFES, FACTORS } from "@/lib/cafes";
import { COLLECTIONS, collectionCount } from "@/lib/collections";
import type { Metadata } from "next";
import Logo, { Wordmark } from "@/components/Logo";
import Footer from "@/components/Footer";
import Reveal from "@/components/Reveal";
import ThemeToggle from "@/components/ThemeToggle";
import StaggerLines from "@/components/StaggerLines";
import CafeSceneLoader from "@/components/CafeSceneLoader";

const SCORED = CAFES.filter((c) => c.workability !== null).length;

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
                  "Cafes you can",
                  <em key="a" className="text-accent-text">actually</em>,
                  "work from.",
                ]}
              />
            </h1>
            <p className="mt-8 max-w-sm text-[17px] leading-relaxed text-paper/60">
              {SCORED} Mumbai cafes graded on {FACTORS.length} factors. Every finding cited.
            </p>
            <Link href="/mumbai" className="wa-btn wa-btn--solid mt-10 !px-6 !py-3">Open the map</Link>
          </div>
          <div className="relative h-[320px] sm:h-[400px] lg:h-[460px]">
            <CafeSceneLoader />
          </div>
        </section>

        <Reveal className="mt-20 max-w-xl sm:mt-28">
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
