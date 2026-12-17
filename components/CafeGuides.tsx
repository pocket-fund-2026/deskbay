import Link from "next/link";
import { ALL_POSTS } from "@/lib/blog";

/** Cafe page -> blog links. The area guide first, then 3 other guides picked by the cafe's slug,
 * so links spread across every post instead of the same few (most posts were not indexed). */
export default function CafeGuides({ cafeSlug, area, areaName }: { cafeSlug: string; area: string; areaName: string }) {
  const areaGuide = ALL_POSTS.find((p) => p.slug === `best-cafes-to-work-from-in-${area}`);
  const rest = ALL_POSTS.filter((p) => p !== areaGuide);
  let h = 0;
  for (const ch of cafeSlug) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const picks = [0, 1, 2].map((i) => rest[(h + i * 7) % rest.length]).filter((p, i, a) => a.indexOf(p) === i);
  const posts = areaGuide ? [areaGuide, ...picks] : picks;
  return (
    <nav aria-label="Guides" className="mt-10">
      <p className="wa-mono mb-3 text-paper/65">Guides{areaGuide ? ` for ${areaName} and more` : ""}</p>
      <ul className="space-y-1 text-[13.5px] text-paper/75">
        {posts.map((p) => (
          <li key={p.slug}>
            <Link href={`/blog/${p.slug}`} className="underline hover:text-paper">{p.title}</Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
