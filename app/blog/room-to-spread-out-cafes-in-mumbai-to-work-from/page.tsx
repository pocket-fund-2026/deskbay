import Link from "next/link";
import BlogShell, { H2, P, postMetadata } from "@/components/BlogShell";
import BlogCafeList from "@/components/BlogCafeList";
import { CAFES } from "@/lib/cafes";
import { DATA_AS_OF, byScore, countByArea, inCollection } from "@/lib/blogData";

const SLUG = "room-to-spread-out-cafes-in-mumbai-to-work-from";
export const metadata = postMetadata(SLUG);

export default function Post() {
  const { list } = inCollection("room-to-spread-out");
  const ranked = byScore(list);
  const top = ranked.slice(0, 10);
  const areas = countByArea(list).filter((a) => a.n > 0);
  const names = top.slice(0, 3).map((c) => c.name).join(", ");
  const answer = `${list.length} of ${CAFES.length} Mumbai cafes are recorded as roomy, with large tables or plenty of seating, most of them in ${areas[0].area.name} (${areas[0].n}). The highest scoring are ${names}. Seating is recorded from listings and visits, not measured, so check each cafe page. Counts as of ${DATA_AS_OF}.`;
  const faqs = [
    { q: "Which Mumbai cafes have large tables to work at?", a: `${list.length} cafes are recorded with large tables or lots of room. The highest scoring are ${names}.` },
    { q: "Which area of Mumbai has the most roomy cafes?", a: `${areas[0].area.name} has ${areas[0].n}${areas[1] ? `, followed by ${areas[1].area.name} with ${areas[1].n}` : ""}.` },
    { q: "Are roomy cafes good for group work or meetings?", a: "Large tables help, but check the noise and stay-length evidence on each cafe page. A big table in a loud room is hard to talk across." },
    { q: "How is seating scored?", a: "Seating is 16% of the workability score: is there a table you can work at comfortably. See the methodology on the about page." },
  ];
  return (
    <BlogShell slug={SLUG} answer={answer} faqs={faqs} sources={[
      { label: "Full list: Mumbai cafes with room to spread out", href: "/collections/room-to-spread-out" },
      { label: "How we score cafes", href: "/about" },
    ]}>
      <H2>Mumbai cafes with room to spread out, ranked by workability</H2>
      <BlogCafeList cafes={top} />
      <H2>Roomy cafes by area</H2>
      <ul className="mt-3 list-disc space-y-1 pl-5 text-[14px] leading-relaxed text-paper/65">
        {areas.map((a) => (
          <li key={a.area.slug}>
            <Link href={`/blog/best-cafes-to-work-from-in-${a.area.slug}`} className="underline hover:text-paper">{a.area.name}</Link>{`: ${a.n}`}
          </li>
        ))}
      </ul>
      <H2>What counts as roomy?</H2>
      <P>{"A cafe is included when it is labelled roomy or large tables, or its seating is recorded as lots of room or plenty of tables. Room does not mean quiet or a welcome to stay: see the "}<Link href="/blog/quiet-cafes-in-mumbai-to-work-from" className="underline hover:text-paper">quiet cafes</Link>{" and "}<Link href="/blog/best-cafes-in-mumbai-where-you-can-stay-three-hours" className="underline hover:text-paper">long-stay</Link>{" guides."}</P>
    </BlogShell>
  );
}
