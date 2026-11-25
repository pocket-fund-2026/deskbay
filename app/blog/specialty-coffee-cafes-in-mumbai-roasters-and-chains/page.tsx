import Link from "next/link";
import BlogShell, { H2, P, postMetadata } from "@/components/BlogShell";
import BlogCafeList from "@/components/BlogCafeList";
import { CAFES } from "@/lib/cafes";
import { DATA_AS_OF, byScore, countByArea, inCollection } from "@/lib/blogData";

const SLUG = "specialty-coffee-cafes-in-mumbai-roasters-and-chains";
export const metadata = postMetadata(SLUG);

export default function Post() {
  const { list } = inCollection("for-the-coffee-itself");
  const has = (c: (typeof list)[number], ...w: string[]) => {
    const l = [...(c.tags ?? []), ...(c.toggles ?? [])].map((t) => t.toLowerCase());
    return w.some((x) => l.includes(x));
  };
  const roasters = list.filter((c) => has(c, "roastery", "micro-roastery", "own roastery"));
  const chains = list.filter((c) => /blue tokai|third wave/i.test(c.name));
  const noLimit = list.filter((c) => has(c, "no time limit"));
  const areas = countByArea(list).filter((a) => a.n > 0);
  const scored = byScore(list).filter((c) => c.workability !== null);
  const top = scored.slice(0, 5).map((c) => c.name).join(", ");
  const answer = `${list.length} of ${CAFES.length} Mumbai cafes on our map are recorded as specialty coffee, roasteries or bakehouses. ${areas[0].area.name} has the most (${areas[0].n}), ${roasters.length} roast their own and ${noLimit.length} are recorded as having no time limit. Counts as of ${DATA_AS_OF}.`;
  const faqs = [
    { q: "How many specialty coffee cafes are on the Bombay Cafe Map?", a: `${list.length} of the ${CAFES.length} cafes we list are tagged specialty coffee, roastery or bakehouse. Counts as of ${DATA_AS_OF}.` },
    { q: "Which Mumbai area has the most specialty coffee cafes?", a: `${areas[0].area.name} has ${areas[0].n}${areas[1] ? `, followed by ${areas[1].area.name} with ${areas[1].n}` : ""}.` },
    { q: "Which of these cafes roast their own coffee?", a: `${roasters.length} are tagged as roasteries: ${roasters.map((c) => c.name).join("; ")}.` },
    { q: "Can I work from a specialty coffee cafe in Mumbai?", a: `Often, but check each one. ${noLimit.length} of the ${list.length} are recorded as having no time limit, and the highest scoring as workplaces are ${top}. A good roast is not a promise of a plug or a signal.` },
  ];
  return (
    <BlogShell slug={SLUG} answer={answer} faqs={faqs} sources={[
      { label: "Full list: Mumbai cafes worth going to for the coffee", href: "/collections/for-the-coffee-itself" },
      { label: "How we score cafes", href: "/about" },
    ]}>
      <H2>Mumbai specialty coffee cafes, by area</H2>
      <ul className="mt-3 list-disc space-y-1 pl-5 text-[14px] leading-relaxed text-paper/65">
        {areas.map((a) => (
          <li key={a.area.slug}>
            <Link href={`/blog/best-cafes-to-work-from-in-${a.area.slug}`} className="underline hover:text-paper">{a.area.name}</Link>{`: ${a.n}`}
          </li>
        ))}
      </ul>
      <H2>The ones that roast their own</H2>
      <BlogCafeList cafes={roasters} />
      <P>{`${chains.length} are branches of Blue Tokai or Third Wave, counting the roasteries among them. The chains are consistent and usually have fast wifi, which is why they show up so often in the `}<Link href="/blog/best-cafes-with-wifi-in-mumbai" className="underline hover:text-paper">wifi guide</Link>{"."}</P>
      <H2>Specialty coffee cafes you can also work from</H2>
      <P>{`${scored.length} of the ${list.length} have a workability score. The highest are below, on the same nine factors as every other cafe.`}</P>
      <BlogCafeList cafes={scored.slice(0, 8)} />
      <H2>What this list is not</H2>
      <P>{"Coffee quality is not scored here. A cafe is on this list because it is recorded as specialty, a roastery or a bakehouse, not because we ranked the cup. For workplaces, see the "}<Link href="/blog/best-cafes-with-power-outlets-in-mumbai" className="underline hover:text-paper">power outlet</Link>{" and "}<Link href="/blog/best-mumbai-cafes-for-video-calls" className="underline hover:text-paper">video call</Link>{" guides."}</P>
    </BlogShell>
  );
}
