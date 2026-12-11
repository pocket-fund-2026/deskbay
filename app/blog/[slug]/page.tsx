import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import BlogShell, { H2, P, postMetadata } from "@/components/BlogShell";
import BlogCafeList from "@/components/BlogCafeList";
import { CAFES } from "@/lib/cafes";
import { EDITIONS, getEdition } from "@/lib/sitReport";

// Sit Report editions. The hand-written posts are static folders next to this file and win over it.
export const dynamicParams = false;
export const generateStaticParams = () => EDITIONS.map((e) => ({ slug: e.slug }));

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const e = getEdition(slug);
  if (!e) return {};
  const m = postMetadata(slug);
  const img = `/newsletter/hero-${e.topic}.png`;
  return { ...m, openGraph: { ...m.openGraph, images: [img] }, twitter: { ...m.twitter, images: [img] } };
}

export default async function Edition({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const e = getEdition(slug);
  if (!e) notFound();
  const notes = Object.fromEntries(e.cafes.map((c) => [c.slug, c.note]));
  const list = e.cafes.map((c) => CAFES.find((x) => x.slug === c.slug)).filter((c) => !!c);
  const prev = EDITIONS.find((x) => x.no === e.no - 1);
  const next = EDITIONS.find((x) => x.no === e.no + 1);
  const itemList = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: e.title,
    itemListElement: list.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, url: `https://bombaycafemap.com/mumbai/${c.slug}` })),
  };
  return (
    <BlogShell slug={slug} hero={false} answer={e.answer} faqs={e.faqs} sources={[
      ...(e.guide ? [{ label: e.guide.label, href: `/blog/${e.guide.slug}` }] : []),
      { label: "How we score cafes", href: "/about" },
      { label: "The Sit Report: free weekly Mumbai cafe newsletter", href: "/sit-report" },
    ]}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemList) }} />
      <Image src={`/newsletter/hero-${e.topic}.png`} alt={e.heroAlt} width={1200} height={560} className="mt-6 h-auto w-full rounded-xl" priority />
      <H2>This week&apos;s picks</H2>
      <BlogCafeList cafes={list} note={(c) => notes[c.slug] || null} />
      <P>
        Scores are read live from the same cited data as the map, so they can move as evidence comes in. This is Sit Report No. {e.no}, published {e.date}.
        {e.guide && <> For the full ranked list, see <Link href={`/blog/${e.guide.slug}`} className="underline hover:text-paper">{e.guide.label}</Link>.</>}
      </P>
      {(prev || next) && (
        <p className="wa-mono mt-6 flex justify-between gap-4 text-paper/65">
          {prev ? <Link href={`/blog/${prev.slug}`} className="hover:text-paper">← No. {prev.no}</Link> : <span />}
          {next ? <Link href={`/blog/${next.slug}`} className="hover:text-paper">No. {next.no} →</Link> : <span />}
        </p>
      )}
    </BlogShell>
  );
}
