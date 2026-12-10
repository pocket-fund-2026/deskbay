import Link from "next/link";
import BlogShell, { H2, P, postMetadata } from "@/components/BlogShell";
import BlogCafeList from "@/components/BlogCafeList";
import { CAFES } from "@/lib/cafes";
import { byScore, countByArea } from "@/lib/blogData";

const SLUG = "new-cafes-in-mumbai-to-work-from-december-2026";
export const metadata = postMetadata(SLUG);

// A fixed batch: what joined the map in the week to 10 December 2026.
const ADDED = `journal-santacruz-west coffee-craft-new-link-road javaphile-worli-koliwada toise-coffee-roastery-brewstudio-worli
bbrwn-cafe-versova cafe-verve-reloaded-naupada i-cafe-reclamation esc-coffee-x-deli-carter-road brew-haus-cafe-dadar-west
prithvi-cafe-juhu house-of-croissant-chapel-road the-village-shop-pali-hill rumbabaa-veera-desai slow-cafe-mahavir-nagar
cordeliere-s-cafe-chapel-road kink-coffee-ranwar thought-coffee-chapel-road that-grocery-cafe-by-foodstories-hill-road
street-coffee-naupada suchali-s-artisan-bakehouse-sector-15 tea-pea-cafe-haridas-nagar coffee-king-dahisar-west
gosssip-corner-cafe-resto-kandarpada tkafe-vallabh-baug-lane breve-bakery-bandstand zaro-bakehouse-linking-road
ink-n-brew-versova solhaus-coffee-borivali-east the-brew-cafe-thakur-village cafe-java-malad-east`.split(/\s+/);

export default function Post() {
  const list = CAFES.filter((c) => ADDED.includes(c.slug));
  const scored = byScore(list.filter((c) => c.workability !== null));
  // shortcut: under 2.0 is left off the ranking, revisit if a low score gets better sources
  const top = scored.filter((c) => c.workability! >= 2);
  const unscored = list.filter((c) => c.workability === null);
  const areas = countByArea(list).filter((a) => a.n > 0);
  const first = top[0];
  const wifi = top.filter((c) => c.scores.wifi !== null);
  const quiet = top.filter((c) => c.scores.quiet !== null && c.scores.quiet >= 3);
  const names = (cs: typeof top) => cs.map((c) => c.name).join(", ");
  const answer = `${list.length} cafes joined the Bombay Cafe Map in the week to 10 December 2026, and ${scored.length} have enough published evidence for a work score. ${first.name} scores highest at ${first.workability!.toFixed(1)}/5. These are new to the map, not necessarily newly opened.`;
  const faqs = [
    { q: "Which of the new cafes is best to work from?", a: `${first.name} has the highest score of this batch, ${first.workability!.toFixed(1)}/5.` },
    { q: "Which of the new cafes have published evidence of wifi?", a: `${names(wifi)}. A report of wifi is not a speed test, so keep a hotspot handy for calls.` },
    { q: "Which of the new cafes are quiet?", a: `${names(quiet)} have a quiet score of 3 or higher out of 5.` },
    { q: "Do any of them have confirmed charging points?", a: "None of the ranked cafes has published evidence about power outlets yet. Charge your laptop before you go." },
    { q: "Why do some cafes have no score?", a: "A cafe gets an overall score only when at least three work factors are backed by a quote from a published source." },
  ];
  return (
    <BlogShell slug={SLUG} answer={answer} faqs={faqs} sources={[
      { label: "Each cafe page lists the quotes and sources behind its score", href: "/mumbai" },
      { label: "How we score cafes", href: "/about" },
    ]}>
      <H2>The best-scored new cafes</H2>
      <BlogCafeList cafes={top} />
      <H2>What has been written about them</H2>
      {top.slice(0, 5).map((c) => (
        <div key={c.slug} className="mt-5">
          <h3 className="text-[15.5px] font-medium">
            <Link href={`/mumbai/${c.slug}`} className="underline">{c.name}</Link>, {c.neighborhood}
          </h3>
          {(["wifi", "quiet", "seating", "work"] as const).map((k) => c.evidence[k] && <P key={k}>{c.evidence[k]}</P>)}
        </div>
      ))}
      <H2>Where the new cafes are</H2>
      <ul className="mt-3 list-disc space-y-1 pl-5 text-[14px] leading-relaxed text-paper/65">
        {areas.map((a) => (
          <li key={a.area.slug}>
            <Link href={`/blog/best-cafes-to-work-from-in-${a.area.slug}`} className="underline hover:text-paper">{a.area.name}</Link>{`: ${a.n}`}
          </li>
        ))}
      </ul>
      <H2>Added, not scored yet</H2>
      <P>We could not find enough published detail to score these. If you have worked from one, <Link href="/submit" className="underline hover:text-paper">tell us about the wifi and plugs</Link>.</P>
      <BlogCafeList cafes={unscored} />
    </BlogShell>
  );
}
