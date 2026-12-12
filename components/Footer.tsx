import Link from "next/link";
import { AREAS } from "@/lib/cafes";
import Logo, { Wordmark } from "@/components/Logo";
import Subscribe from "@/components/Subscribe";
import BackToTop from "@/components/BackToTop";

const EXPLORE = [
  ["/mumbai", "The map"],
  ["/collections", "Best-of lists"],
  ["/blog", "Blog"],
  ["/about", "How we score"],
  ["/glossary", "Glossary"],
  ["/submit", "Submit a cafe"],
] as const;

export default function Footer() {
  return (
    <footer className="ft relative z-10 border-t border-paper/10 px-6 pb-8 pt-12 sm:px-10">
      <div className="mx-auto max-w-6xl">
        <div className="ft-hero">
          <p className="wa-mono ft-kicker text-paper/65">
            <span className="ft-wifi" aria-hidden="true"><i /><i /><i /><i /></span>
            Full bars, every table
          </p>
          <p className="font-display ft-big">
            A table for <em>three hours</em>, found.
          </p>
        </div>

        <div className="mt-10 grid gap-10 sm:grid-cols-[1.2fr_0.8fr_1.4fr]">
          <div>
            <div className="flex items-center gap-1.5 font-display text-[17px] tracking-tight">
              <Logo size={20} />
              <Wordmark />
            </div>
            <p className="mt-3 max-w-xs text-[13px] leading-relaxed text-paper/65">
              Mumbai cafes scored on whether you can actually work from them: wifi, power,
              seating and noise, with every finding cited.
            </p>
            <a
              href="https://www.instagram.com/bombaycafemap/"
              target="_blank"
              rel="noopener noreferrer me"
              aria-label="Bombay Cafe Map on Instagram"
              className="ft-pill mt-4"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="2" y="2" width="20" height="20" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r="1.1" fill="currentColor" stroke="none" />
              </svg>
              @bombaycafemap
            </a>
          </div>

          <div>
            <p className="wa-mono mb-3 text-paper/65">Explore</p>
            <nav className="flex flex-col gap-3 text-[14px] sm:gap-1.5">
              {EXPLORE.map(([href, label]) => (
                <Link key={href} href={href} className="ft-link">
                  <span>{label}</span>
                  <span className="ft-arrow" aria-hidden="true">→</span>
                </Link>
              ))}
            </nav>
          </div>

          <div>
            <p className="wa-mono mb-3 text-paper/65">Areas</p>
            <nav className="flex flex-wrap gap-2">
              {Object.values(AREAS).map((area) => (
                <Link key={area.slug} href={`/mumbai?area=${area.slug}`} className="ft-chip">
                  {area.name}
                </Link>
              ))}
            </nav>
          </div>
        </div>

        <Subscribe />

        <div className="wa-mono mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-paper/10 pt-5 text-paper/65">
          <span>© 2026 Bombay Cafe Map</span>
          <nav className="flex gap-4">
            <Link href="/sit-report" className="hover:text-paper">Sit Report</Link>
            <Link href="/contact" className="hover:text-paper">Contact</Link>
            <Link href="/privacy" className="hover:text-paper">Privacy</Link>
            <Link href="/terms" className="hover:text-paper">Terms</Link>
          </nav>
          <BackToTop />
        </div>
      </div>
    </footer>
  );
}
