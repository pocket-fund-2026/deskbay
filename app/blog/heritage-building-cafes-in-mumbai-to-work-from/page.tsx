import Link from "next/link";
import BlogShell, { H2, P, postMetadata } from "@/components/BlogShell";
import BlogCafeList from "@/components/BlogCafeList";
import { CAFES } from "@/lib/cafes";
import { DATA_AS_OF, byScore, countByArea, inCollection } from "@/lib/blogData";

const SLUG = "heritage-building-cafes-in-mumbai-to-work-from";
export const metadata = postMetadata(SLUG);

export default function Post() {
  const { list } = inCollection("heritage-buildings");
  const ranked = byScore(list);
  const top = ranked.slice(0, 10);
  const areas = countByArea(list).filter((a) => a.n > 0);
  const names = top.slice(0, 3).map((c) => c.name).join(", ");
  const answer = `${list.length} of ${CAFES.length} Mumbai cafes are recorded as sitting in a heritage building and still work as places to work, most of them in ${areas[0].area.name} (${areas[0].n}). The highest scoring are ${names}. Old Irani cafes and institutions are left out on purpose, as they score poorly for laptops. Counts as of ${DATA_AS_OF}.`;
  const faqs = [
    { q: "Which Mumbai cafes in heritage buildings can I work from?", a: `${list.length} cafes are recorded in heritage buildings and rated workable. The highest scoring are ${names}.` },
    { q: "Which area has the most heritage-building cafes?", a: `${areas[0].area.name} has ${areas[0].n}${areas[1] ? `, followed by ${areas[1].area.name} with ${areas[1].n}` : ""}.` },
    { q: "Why are the Irani cafes not in this list?", a: "Irani cafes and institutions were built to turn tables, not to host a laptop for hours, and they score low on power, wifi and staying time. They have their own list of places worth visiting without the laptop." },
    { q: "Do heritage buildings have good wifi and plugs?", a: "Not by default. Old stone and mill buildings can be poor for both, so each cafe is scored on the same nine factors as every other cafe, and the plug and wifi evidence is on its page." },
  ];
  return (
    <BlogShell slug={SLUG} answer={answer} faqs={faqs} sources={[
      { label: "Full list: Mumbai cafes in heritage buildings", href: "/collections/heritage-buildings" },
      { label: "Old Bombay cafes, not for laptops", href: "/collections/old-bombay-not-for-laptops" },
      { label: "How we score cafes", href: "/about" },
    ]}>
      <H2>Mumbai cafes in heritage buildings, ranked by workability</H2>
      <BlogCafeList cafes={top} />
      <H2>Heritage-building cafes by area</H2>
      <ul className="mt-3 list-disc space-y-1 pl-5 text-[14px] leading-relaxed text-paper/65">
        {areas.map((a) => (
          <li key={a.area.slug}>
            <Link href={`/blog/best-cafes-to-work-from-in-${a.area.slug}`} className="underline hover:text-paper">{a.area.name}</Link>{`: ${a.n}`}
          </li>
        ))}
      </ul>
      <H2>What is left out, and why</H2>
      <P>{"These are newer cafes that took over old rooms and kept them workable. The Irani cafes and institutions people usually mean by old Bombay are a separate list, because most of them were not built for a laptop: see the "}<Link href="/collections/old-bombay-not-for-laptops" className="underline hover:text-paper">old Bombay list</Link>{". A heritage building is no promise of a plug or a signal, so check the "}<Link href="/blog/best-cafes-with-power-outlets-in-mumbai" className="underline hover:text-paper">power outlet</Link>{" and "}<Link href="/blog/best-cafes-with-wifi-in-mumbai" className="underline hover:text-paper">wifi</Link>{" guides too."}</P>
    </BlogShell>
  );
}
