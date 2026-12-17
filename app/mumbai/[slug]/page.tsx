import Image from "next/image";
import Link from "next/link";
import Subscribe from "@/components/Subscribe";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { AREAS, CAFES, getCafe, isIndexable, nearbyCafes } from "@/lib/cafes";
import { getApprovedCafeBySlug } from "@/lib/submissions";
import { tier, SCORE_ROWS, EVIDENCE_ORDER } from "@/lib/scoreTier";
import ThemeToggle from "@/components/ThemeToggle";
import PinBadge from "@/components/PinBadge";
import VoteAndComments from "@/components/VoteAndComments";
import StillTrue from "@/components/StillTrue";
import OpenBadge from "@/components/OpenBadge";
import { parseOpeningHours, toSchemaOpeningHours } from "@/lib/hours";
import { cafeDescription, cafeTitle } from "@/lib/snippet";
import ScoreFill from "@/components/ScoreFill";
import CafeGuides from "@/components/CafeGuides";
import CountUp from "@/components/CountUp";
import { cafeInsight } from "@/lib/cafeInsights";
import { getVisit } from "@/lib/visits";
import { distanceKm, formatDistance } from "@/lib/distance";

const SITE_URL = "https://bombaycafemap.com";

export function generateStaticParams() {
  return CAFES.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const cafe = getCafe(slug) ?? (await getApprovedCafeBySlug(slug));
  if (!cafe) return {};

  // Lead with the answer, not the name they just typed — see lib/snippet.ts.
  const title = cafeTitle(cafe);
  const description = cafeDescription(cafe);
  const image = cafe.images[0]?.url ?? "/opengraph-image";

  return {
    title,
    description,
    alternates: { canonical: `/mumbai/${cafe.slug}` },
    ...(getCafe(slug) && !isIndexable(getCafe(slug)!) ? { robots: { index: false, follow: true } } : {}),
    openGraph: {
      title: `${title} · Bombay Cafe Map`,
      description,
      url: `${SITE_URL}/mumbai/${cafe.slug}`,
      type: "website",
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} · Bombay Cafe Map`,
      description,
      images: [image],
    },
  };
}

function ScoreBar({ label, value }: { label: string; value: number | null }) {
  return (
    <div className="flex items-center gap-2">
      <span className="wa-mono w-16 shrink-0 text-paper/65">{label}</span>
      <div className="h-[5px] flex-1 rounded-full bg-paper/[0.07]">
        {value !== null && <ScoreFill value={value} color={tier(value).color} />}
      </div>
      <span className="wa-mono w-4 text-right text-paper/65">{value ?? "–"}</span>
    </div>
  );
}

export default async function CafePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const cafe = getCafe(slug) ?? (await getApprovedCafeBySlug(slug));
  if (!cafe) notFound();

  const areaName = AREAS[cafe.area].name;
  const nearby = nearbyCafes(cafe);
  const insight = cafeInsight(cafe);
  const visit = getVisit(cafe.slug);
  // Closest listed cafes by straight-line distance from the recorded coordinates.
  const closest = CAFES.filter((c) => c.slug !== cafe.slug)
    .map((c) => ({ c, km: distanceKm(cafe, c) }))
    .sort((a, b) => a.km - b.km)
    .slice(0, 4);
  const schemaHours = toSchemaOpeningHours(parseOpeningHours(cafe.openingHours));

  // The amenities people actually search for ("does blue tokai have wifi"),
  // stated as structured facts rather than left buried in the prose. Only
  // what the data records — an absent field means unknown, not absent.
  const amenities = [
    cafe.attrs?.wifi
      ? { name: "Wi-Fi", value: true, note: String(cafe.attrs.wifi) }
      : null,
    cafe.attrs?.charging
      ? { name: "Power outlets", value: true, note: String(cafe.attrs.charging) }
      : null,
    cafe.toggles.includes("No time limit")
      ? { name: "No time limit", value: true, note: null }
      : null,
    cafe.tags.includes("outdoor seating")
      ? { name: "Outdoor seating", value: true, note: null }
      : null,
  ].filter((a): a is { name: string; value: boolean; note: string | null } => a !== null);

  const cafeLd = {
    "@context": "https://schema.org",
    "@type": "CafeOrCoffeeShop",
    name: cafe.name,
    url: cafe.website ?? undefined,
    ...(cafe.images.length > 0 ? { image: cafe.images.map((i) => i.url) } : {}),
    address: {
      "@type": "PostalAddress",
      streetAddress: cafe.address,
      addressLocality: "Mumbai",
      addressRegion: "Maharashtra",
      addressCountry: "IN",
    },
    geo: { "@type": "GeoCoordinates", latitude: cafe.latitude, longitude: cafe.longitude },
    // schema.org wants "Mo-Th 07:30-22:00", not the prose we show readers.
    ...(schemaHours ? { openingHours: schemaHours } : {}),
    ...(cafe.attrs?.avgFoodCost ? { priceRange: String(cafe.attrs.avgFoodCost) } : {}),
    ...(amenities.length > 0
      ? {
          amenityFeature: amenities.map((a) => ({
            "@type": "LocationFeatureSpecification",
            name: a.name,
            value: a.value,
            ...(a.note ? { description: a.note } : {}),
          })),
        }
      : {}),
    ...(cafe.menuUrl ? { hasMenu: cafe.menuUrl } : {}),
  };

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Bombay Cafe Map", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Mumbai", item: `${SITE_URL}/mumbai` },
      { "@type": "ListItem", position: 3, name: areaName, item: `${SITE_URL}/mumbai?area=${cafe.area}` },
      { "@type": "ListItem", position: 4, name: cafe.name, item: `${SITE_URL}/mumbai/${cafe.slug}` },
    ],
  };

  const reviewLd =
    cafe.workability !== null
      ? {
          "@context": "https://schema.org",
          "@type": "Review",
          itemReviewed: {
            "@type": "CafeOrCoffeeShop",
            name: cafe.name,
            ...(cafe.images.length > 0 ? { image: cafe.images.map((i) => i.url) } : {}),
          },
          reviewRating: {
            "@type": "Rating",
            ratingValue: cafe.workability,
            bestRating: 5,
            worstRating: 0,
          },
          author: { "@type": "Organization", name: "Bombay Cafe Map", url: SITE_URL },
          reviewBody: cafe.editorialNote,
          ...(cafe.lastVerifiedAt ? { datePublished: cafe.lastVerifiedAt } : {}),
        }
      : null;

  return (
    <main className="min-h-dvh bg-ink px-6 py-10 text-paper sm:px-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(cafeLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
      {reviewLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(reviewLd) }}
        />
      )}

      <div className="mx-auto max-w-2xl">
        <div className="flex items-start justify-between gap-4">
          <nav className="wa-mono flex flex-wrap gap-1.5 text-paper/65">
            <Link href="/" className="-my-1.5 py-1.5 transition-colors hover:text-paper">Bombay Cafe Map</Link>
            <span>/</span>
            <Link href="/mumbai" className="-my-1.5 py-1.5 transition-colors hover:text-paper">Mumbai</Link>
            <span>/</span>
            <Link href={`/mumbai?area=${cafe.area}`} className="-my-1.5 py-1.5 transition-colors hover:text-paper">{areaName}</Link>
          </nav>
          <ThemeToggle />
        </div>

        {cafe.images.length > 0 ? (
          <div className="mt-5 grid gap-2 sm:grid-cols-2">
            {cafe.images.slice(0, 4).map((img, i) => (
              <figure
                key={img.url}
                className={`relative overflow-hidden rounded-xl border border-paper/10 ${i === 0 ? "sm:col-span-2 aspect-[16/9]" : "aspect-[4/3]"}`}
              >
                <Image
                  src={img.url}
                  alt={img.alt}
                  fill
                  unoptimized
                  sizes="(max-width: 640px) 100vw, 640px"
                  className="object-cover"
                />
                {img.credit && (
                  <figcaption className="wa-mono absolute bottom-1.5 right-2 rounded bg-black/60 px-1.5 py-0.5 text-[9px] text-paper/70">
                    {img.credit}
                  </figcaption>
                )}
              </figure>
            ))}
          </div>
        ) : (
          <div
            aria-hidden
            className="relative mt-5 flex aspect-[16/9] items-center justify-center overflow-hidden rounded-xl border border-paper/10"
            style={{
              background: `linear-gradient(160deg, ${tier(cafe.workability).color}26 0%, transparent 65%), radial-gradient(circle at 30% 30%, ${tier(cafe.workability).color}18, transparent 55%)`,
            }}
          >
            <PinBadge color={tier(cafe.workability).color} size={34} />
            <span className="wa-mono absolute bottom-2 left-3 text-paper/65">Photo not yet available</span>
          </div>
        )}

        <div className="mt-6 flex items-start justify-between gap-4">
          <div>
            <h1 className="font-display text-[clamp(1.7rem,4vw,2.3rem)] font-medium leading-tight">
              {cafe.name}
            </h1>
            <p className="wa-mono mt-1.5 text-paper/65">
              {cafe.neighborhood} · {areaName}
            </p>
          </div>
          <div
            className="flex shrink-0 flex-col items-center justify-center rounded-full"
            style={{
              width: 62,
              height: 62,
              border: `2px solid ${tier(cafe.workability).color}`,
              boxShadow: `0 0 0 3px ${tier(cafe.workability).color}22`,
            }}
          >
            <div className="font-display text-[19px] leading-none">
              {cafe.workability !== null ? <CountUp value={cafe.workability} /> : "–"}
            </div>
            <div className="wa-mono mt-0.5 text-[8px] uppercase text-paper/65">/5</div>
          </div>
        </div>
        <p className="wa-mono mt-2" style={{ color: tier(cafe.workability).color }}>
          {tier(cafe.workability).label}
        </p>

        <p className="mt-4 text-[15px] leading-relaxed text-paper/75">{cafe.editorialNote}</p>
        {cafe.whyWeRecommend && cafe.whyWeRecommend !== cafe.editorialNote && (
          <p className="mt-3 text-[14px] leading-relaxed text-paper/65">{cafe.whyWeRecommend}</p>
        )}

        <div className="mt-5 flex flex-wrap gap-2 text-[12.5px]">
          {cafe.website && (
            <a href={cafe.website} target="_blank" rel="noopener noreferrer" className="wa-btn border-paper/15">
              Website
            </a>
          )}
          {cafe.instagram && (
            <a href={cafe.instagram} target="_blank" rel="noopener noreferrer" className="wa-btn border-paper/15">
              Instagram
            </a>
          )}
          {cafe.menuUrl && (
            <a href={cafe.menuUrl} target="_blank" rel="noopener noreferrer" className="wa-btn border-paper/15">
              Order / menu
            </a>
          )}
          <a href={cafe.googleMapsUrl} target="_blank" rel="noopener noreferrer" className="wa-btn border-paper/15">
            Directions
          </a>
          <Link href={`/mumbai?area=${cafe.area}&cafe=${cafe.slug}`} className="wa-btn wa-btn--solid !bg-paper !text-ink">
            See on the map
          </Link>
        </div>

        {cafe.openingHours && (
          <div className="mt-5 flex flex-wrap items-center gap-2.5">
            <OpenBadge openingHours={cafe.openingHours} />
            <p className="wa-mono text-paper/65">{cafe.openingHours}</p>
          </div>
        )}
        <p className="mt-1 text-[13.5px] leading-relaxed text-paper/65">{cafe.address}</p>

        <div className="mt-6 space-y-1.5">
          {SCORE_ROWS.filter((r) => cafe.scores[r.key] !== null).map((r) => (
            <ScoreBar key={r.key} label={r.label} value={cafe.scores[r.key]} />
          ))}
        </div>
        {SCORE_ROWS.some((r) => cafe.scores[r.key] === null) && (
          <p className="wa-mono mt-2 text-paper/65">
            Not enough evidence:{" "}
            {SCORE_ROWS.filter((r) => cafe.scores[r.key] === null)
              .map((r) => r.label)
              .join(", ")}
          </p>
        )}

        {cafe.toggles.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {cafe.toggles.map((t) => (
              <span key={t} className="wa-mono rounded-full border border-paper/10 px-2 py-1 text-paper/65">
                {t}
              </span>
            ))}
          </div>
        )}

        {cafe.publicRating && (
          <p className="wa-mono mt-4 text-paper/65">
            {cafe.publicRating.value.toFixed(1)}★ public rating ({cafe.publicRating.count}) via{" "}
            {cafe.publicRating.source}
          </p>
        )}

        {cafe.synthesis && (
          <div
            className="mt-7 rounded-lg border-l-2 bg-paper/[0.03] p-4"
            style={{ borderColor: tier(cafe.workability).color }}
          >
            <p className="wa-mono mb-1.5 text-paper/65">Verdict</p>
            <p className="text-[14px] leading-relaxed text-paper/70">{cafe.synthesis}</p>
          </div>
        )}

        {visit && (
          <section className="mt-7 rounded-lg border border-paper/12 p-4" aria-labelledby="visit-heading">
            <h2 id="visit-heading" className="font-display text-[17px] font-medium leading-snug">
              Visit notes
            </h2>
            <p className="wa-mono mt-1 text-paper/65">
              First-hand, visited {visit.visitedOn}
              {visit.visitedBy ? ` by ${visit.visitedBy}` : ""}
            </p>
            <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-[13.5px] text-paper/75">
              {visit.wifiDownMbps != null && (
                <>
                  <dt className="text-paper/65">Wi-Fi speed test</dt>
                  <dd>
                    {visit.wifiDownMbps} Mbps down
                    {visit.wifiUpMbps != null ? `, ${visit.wifiUpMbps} Mbps up` : ""}
                    {visit.wifiNote ? ` (${visit.wifiNote})` : ""}
                  </dd>
                </>
              )}
              {visit.plugPoints != null && (
                <>
                  <dt className="text-paper/65">Plug points counted</dt>
                  <dd>
                    {visit.plugPoints}
                    {visit.plugNote ? `, ${visit.plugNote}` : ""}
                  </dd>
                </>
              )}
              {visit.seatingNote && (
                <>
                  <dt className="text-paper/65">Seating</dt>
                  <dd>{visit.seatingNote}</dd>
                </>
              )}
              {visit.timeLimit && (
                <>
                  <dt className="text-paper/65">Time limit</dt>
                  <dd>{visit.timeLimit}</dd>
                </>
              )}
              {visit.coffeePriceInr != null && (
                <>
                  <dt className="text-paper/65">Price of a coffee</dt>
                  <dd>₹{visit.coffeePriceInr}</dd>
                </>
              )}
            </dl>
            {visit.notes && <p className="mt-3 text-[13.5px] leading-relaxed text-paper/70">{visit.notes}</p>}
            {visit.photos && visit.photos.length > 0 && (
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {visit.photos.map((ph) => (
                  <figure key={ph.src} className="overflow-hidden rounded-lg border border-paper/10">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={ph.src} alt={ph.alt} loading="lazy" className="h-auto w-full" />
                    {ph.credit && <figcaption className="wa-mono px-2 py-1 text-paper/65">{ph.credit}</figcaption>}
                  </figure>
                ))}
              </div>
            )}
          </section>
        )}

        <section className="mt-7" aria-labelledby="compare-heading">
          <h2 id="compare-heading" className="font-display text-[17px] font-medium leading-snug">
            {insight.heading}
          </h2>
          <div className="mt-2 space-y-2.5 text-[14px] leading-relaxed text-paper/70">
            {insight.paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </section>

        <div className="mt-7">
          <p className="wa-mono mb-2 text-paper/65">Where the scores come from</p>
          <ul className="space-y-3">
            {EVIDENCE_ORDER.filter(({ key }) => cafe.evidence[key]).map(({ key, label }) => (
              <li key={key} className="border-l-2 border-paper/10 pl-3">
                <p className="text-[12.5px] font-medium text-paper/65">{label}</p>
                <p className="mt-0.5 text-[13px] leading-relaxed text-paper/65">{cafe.evidence[key]}</p>
              </li>
            ))}
          </ul>
        </div>

        {cafe.tags.length > 0 && (
          <div className="mt-6 flex flex-wrap gap-1.5">
            {cafe.tags.map((t) => (
              <span key={t} className="wa-mono text-paper/65">
                #{t.replace(/\s+/g, "-")}
              </span>
            ))}
          </div>
        )}

        {cafe.sources.length > 0 && (
          <p className="wa-mono mt-6 text-paper/65">
            Sources: {cafe.sources.join(" · ")} · verified {cafe.lastVerifiedAt}
          </p>
        )}

        <StillTrue slug={cafe.slug} lastVerifiedAt={cafe.lastVerifiedAt} />

        <VoteAndComments slug={cafe.slug} />

        {cafe.images.some((i) => i.license) ? (
          <p className="wa-mono mt-3 text-paper/65">
            Photos via Wikimedia Commons, licensed{" "}
            {[...new Set(cafe.images.map((i) => i.license).filter(Boolean))].join(", ")}.
          </p>
        ) : cafe.images.some((i) => i.credit) ? (
          <p className="wa-mono mt-3 text-paper/65">
            Photo courtesy of{" "}
            {[...new Set(cafe.images.map((i) => i.credit).filter(Boolean))].join(", ")}.
          </p>
        ) : (
          <p className="wa-mono mt-3 text-paper/65">
            Photo not yet available. We only show photos we have the right to use; none is shown here
            rather than a stand-in.
          </p>
        )}

        <div className="mt-10">
          <p className="wa-mono mb-3 text-paper/65">Nearest cafes on the map</p>
          <ul className="space-y-1.5 text-[13.5px]">
            {closest.map(({ c, km }) => (
              <li key={c.slug}>
                <Link href={`/mumbai/${c.slug}`} className="underline hover:text-paper">{c.name}</Link>
                <span className="wa-mono ml-2 text-paper/65">
                  {formatDistance(km)} away{c.workability !== null ? ` · ${c.workability.toFixed(1)}/5` : ""}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <CafeGuides cafeSlug={cafe.slug} area={cafe.area} areaName={areaName} />

        {nearby.length > 0 && (
          <div className="mt-10">
            <p className="wa-mono mb-3 text-paper/65">More in {areaName}</p>
            <div className="grid gap-2.5 sm:grid-cols-3">
              {nearby.map((n) => (
                <Link
                  key={n.slug}
                  href={`/mumbai/${n.slug}`}
                  className="rounded-xl border border-paper/10 p-3.5 transition-colors hover:bg-paper/[0.04]"
                >
                  <div className="flex items-center gap-2">
                    <PinBadge color={tier(n.workability).color} size={12} />
                    <p className="font-display text-[13.5px] font-medium leading-snug">{n.name}</p>
                  </div>
                  <p className="wa-mono mt-1.5 text-paper/65">{n.neighborhood}</p>
                </Link>
              ))}
            </div>
          </div>
        )}

        <Subscribe />

        <Link href="/mumbai" className="wa-btn wa-btn--solid mt-10 !bg-paper !text-ink">
          ← All cafes
        </Link>
      </div>
    </main>
  );
}
