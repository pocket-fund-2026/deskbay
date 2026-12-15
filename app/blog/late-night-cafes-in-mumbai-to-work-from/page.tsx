import Link from "next/link";
import BlogShell, { H2, P, postMetadata } from "@/components/BlogShell";
import BlogCafeList from "@/components/BlogCafeList";
import { CAFES, type Cafe } from "@/lib/cafes";
import { DATA_AS_OF, byScore, countByArea } from "@/lib/blogData";
import { parseOpeningHours } from "@/lib/hours";

const SLUG = "late-night-cafes-in-mumbai-to-work-from";
export const metadata = postMetadata(SLUG);

/** True when every day of the week has an interval running to `minute` or later. Closed or unparsed days fail. */
const openUntil = (c: Cafe, minute: number) =>
  parseOpeningHours(c.openingHours)?.every((day) => day.some((i) => i.end >= minute)) ?? false;

/** Our own listing says to use it by day, so it must not be recommended for late work. */
const dayOnly = (c: Cafe) => /\b(daytime|by day)\b/i.test(c.synthesis ?? "");

export default function Post() {
  const withHours = CAFES.filter((c) => parseOpeningHours(c.openingHours));
  const late = CAFES.filter((c) => openUntil(c, 24 * 60));
  const past = late.filter((c) => openUntil(c, 24 * 60 + 30));
  const eleven = CAFES.filter((c) => openUntil(c, 23 * 60));
  const scored = byScore(late).filter((c) => c.workability !== null && !dayOnly(c));
  const top = scored.slice(0, 10);
  const areas = countByArea(late).filter((a) => a.n > 0);
  const names = top.slice(0, 3).map((c) => c.name).join("; ");
  const hours = (c: Cafe) => c.openingHours;
  const answer = `${late.length} of the ${withHours.length} Mumbai cafes with readable opening hours on our map are recorded as open until midnight or later all seven days, and ${past.length} of those until 12:30am or later. ${areas[0].area.name} has the most (${areas[0].n}). The highest scoring to work from are ${names}. Counts as of ${DATA_AS_OF}.`;
  const faqs = [
    { q: "Which Mumbai cafes are open till midnight and good for work?", a: `${late.length} cafes are recorded as open to midnight or later every day. The highest scoring as workplaces are ${names}.` },
    { q: "Which area has the most late-night cafes?", a: `${areas[0].area.name} has ${areas[0].n}${areas[1] ? `, followed by ${areas.filter((a) => a.n === areas[1].n).map((a) => a.area.name).join(", ")} with ${areas[1].n}${areas[2]?.n === areas[1].n ? " each" : ""}` : ""}.` },
    { q: "How many cafes are open until at least 11pm?", a: `${eleven.length} of the ${withHours.length} cafes with readable hours are recorded as open until 11pm or later all seven days.` },
    { q: "Are these closing times guaranteed?", a: "No. They are the recorded opening hours. Kitchens often close earlier, so check the cafe before a late session." },
  ];
  return (
    <BlogShell slug={SLUG} answer={answer} faqs={faqs} sources={[
      { label: "Check which cafes are open now on the map", href: "/mumbai" },
      { label: "How we score cafes", href: "/about" },
    ]}>
      <H2>Cafes open till midnight or later, ranked by workability</H2>
      <BlogCafeList cafes={top} note={hours} />
      <H2>Open until 12:30am or later</H2>
      <BlogCafeList cafes={byScore(past).filter((c) => !dayOnly(c)).slice(0, 10)} note={hours} />
      <H2>Late-night cafes by area</H2>
      <ul className="mt-3 list-disc space-y-1 pl-5 text-[14px] leading-relaxed text-paper/65">
        {areas.map((a) => (
          <li key={a.area.slug}>
            <Link href={`/blog/best-cafes-to-work-from-in-${a.area.slug}`} className="underline hover:text-paper">{a.area.name}</Link>{`: ${a.n}`}
          </li>
        ))}
      </ul>
      <H2>What late hours do not tell you</H2>
      <P>{"Being open late does not mean a table stays quiet, or that a cafe wants a laptop on it at 11pm. We left out cafes that our listings describe as daytime work spots, such as "}<Link href="/mumbai/pali-village-cafe-union-park" className="underline hover:text-paper">Pali Village Cafe</Link>{", which turns bar-like in the evening. Wifi is not confirmed at every cafe here, so open the listing before you go. Check the "}<Link href="/blog/quiet-cafes-in-mumbai-to-work-from" className="underline hover:text-paper">quiet cafes</Link>{" and "}<Link href="/blog/best-cafes-in-mumbai-where-you-can-stay-three-hours" className="underline hover:text-paper">long-stay</Link>{" guides as well."}</P>
    </BlogShell>
  );
}
