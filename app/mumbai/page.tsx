import type { Metadata } from "next";
import { AREAS, CAFES, FACTORS, type AreaSlug } from "@/lib/cafes";
import { getApprovedCafes } from "@/lib/submissions";
import { fitDesc } from "@/lib/meta";
import MumbaiScreen from "./MumbaiScreen";

export const dynamic = "force-dynamic";

const SITE_URL = "https://bombaycafemap.com";

function resolveArea(area?: string): AreaSlug | "all" {
  return area && Object.prototype.hasOwnProperty.call(AREAS, area) ? (area as AreaSlug) : "all";
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ area?: string; cafe?: string }>;
}): Promise<Metadata> {
  const { area: rawArea } = await searchParams;
  const area = resolveArea(rawArea);

  const title =
    area === "all"
      ? "Mumbai: cafes you can work from"
      : `${AREAS[area].name}: cafes you can work from`;
  const count = area === "all" ? CAFES.length : CAFES.filter((c) => c.area === area).length;
  const base =
    area === "all"
      ? "Cafes across Mumbai ranked on wifi, power outlets, noise and seating. Find one you can actually work from."
      : `Every work-friendly cafe in ${AREAS[area].name}, Mumbai, ranked on wifi, power outlets, noise and seating.`;
  const description = fitDesc(base, [`${count} cafes on the map, with every finding cited.`, "See scores, addresses and hours."]);
  const path = area === "all" ? "/mumbai" : `/mumbai?area=${area}`;

  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title: `${title} · Bombay Cafe Map`,
      description,
      url: `${SITE_URL}${path}`,
      type: "website",
      images: ["/opengraph-image"],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} · Bombay Cafe Map`,
      description,
      images: ["/opengraph-image"],
    },
  };
}

export default async function MumbaiPage({
  searchParams,
}: {
  searchParams: Promise<{ area?: string; cafe?: string }>;
}) {
  const { area: rawArea, cafe: rawCafe } = await searchParams;
  const area = resolveArea(rawArea);

  // Reader-submitted cafes go live the moment an admin approves them —
  // merged in here rather than requiring a rebuild, at the cost of these
  // not yet appearing in the (build-time) sitemap or best-of lists.
  const approved = await getApprovedCafes();
  const allCafes = [...CAFES, ...approved];
  const cafes = area === "all" ? allCafes : allCafes.filter((c) => c.area === area);
  // "See on the map" from a cafe's own page used to drop the reader on the
  // whole area with nothing marked — same complaint as landing at an
  // address with no pin. Only honor a slug that's actually in view, so a
  // stale or mistyped ?cafe= doesn't silently select nothing.
  const initialSelected = rawCafe && cafes.some((c) => c.slug === rawCafe) ? rawCafe : null;

  const itemListLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name:
      area === "all" ? "Cafes to work from in Mumbai" : `Cafes to work from in ${AREAS[area].name}`,
    numberOfItems: cafes.length,
    itemListElement: cafes.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: {
        "@type": "CafeOrCoffeeShop",
        name: c.name,
        address: {
          "@type": "PostalAddress",
          streetAddress: c.address,
          addressLocality: "Mumbai",
          addressRegion: "Maharashtra",
          addressCountry: "IN",
        },
        ...(c.website ? { url: c.website } : {}),
        geo: {
          "@type": "GeoCoordinates",
          latitude: c.latitude,
          longitude: c.longitude,
        },
      },
    })),
  };

  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Bombay Cafe Map", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Mumbai", item: `${SITE_URL}/mumbai` },
      ...(area !== "all"
        ? [{ "@type": "ListItem", position: 3, name: AREAS[area].name, item: `${SITE_URL}/mumbai?area=${area}` }]
        : []),
    ],
  };

  // Counts and weights come from the data so the answers can't drift from the page.
  const where = area === "all" ? "Mumbai" : AREAS[area].name;
  const faq = [
    {
      q: `How many work-friendly cafes are there in ${where}?`,
      a: `Bombay Cafe Map lists ${cafes.length} cafe${cafes.length === 1 ? "" : "s"} in ${where}${area === "all" ? ` across ${Object.keys(AREAS).length} areas` : ""}.`,
    },
    {
      q: "How are the cafes ranked?",
      a: `Each cafe is scored on ${FACTORS.length} factors: ${FACTORS.map((f) => `${f.label.toLowerCase()} (${f.weight}%)`).join(", ")}.`,
    },
  ];
  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }}
      />
      <MumbaiScreen initialArea={area} allCafes={allCafes} initialSelected={initialSelected} />
      <section className="bg-ink px-6 py-10 text-paper/80">
        <h2 className="font-display text-xl text-paper">Questions</h2>
        {faq.map((f) => (
          <div key={f.q} className="mt-4">
            <h3 className="text-paper">{f.q}</h3>
            <p>{f.a}</p>
          </div>
        ))}
      </section>
    </>
  );
}
