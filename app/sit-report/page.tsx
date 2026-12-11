import Link from "next/link";
import type { Metadata } from "next";
import Subscribe from "@/components/Subscribe";
import ThemeToggle from "@/components/ThemeToggle";
import { EDITIONS } from "@/lib/sitReport";

const SITE_URL = "https://bombaycafemap.com";
const TITLE = "The Sit Report: a free weekly Mumbai cafe newsletter";
const DESCRIPTION = "A free weekly email from Bombay Cafe Map: a new theme every Thursday, with Mumbai cafes ranked for working on wifi, power, quiet and seating. Cited, never guessed.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/sit-report" },
  openGraph: { title: `${TITLE} · Bombay Cafe Map`, description: DESCRIPTION, url: `${SITE_URL}/sit-report`, type: "website", images: ["/newsletter/hero-best-of.png"] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: ["/newsletter/hero-best-of.png"] },
};

const FAQS = [
  { q: "What is the Sit Report?", a: "The Sit Report is a free weekly newsletter from Bombay Cafe Map. Each edition picks one theme, such as where the wifi holds up, the quietest corners or old Bombay hideouts, and ranks Mumbai cafes for it using our cited workability scores." },
  { q: "Who is the Sit Report for?", a: "Freelancers, remote workers, students, founders and anyone in Mumbai who needs a table, a plug and a good connection for a few hours." },
  { q: "How often does it come out?", a: "Once a week, on Thursday. Every edition is also published on this site as a blog post, so you can read it without subscribing." },
  { q: "Does it cost anything?", a: "No. It is free and you can unsubscribe with one click from any email." },
  { q: "Where do the cafe scores come from?", a: "Each cafe is scored on a nine-factor workability model built from published evidence, and every finding is cited on the cafe's page. Where evidence is missing we say so instead of guessing." },
];

export default function SitReport() {
  const ld = [
    { "@context": "https://schema.org", "@type": "CollectionPage", name: TITLE, url: `${SITE_URL}/sit-report`, description: DESCRIPTION,
      publisher: { "@type": "Organization", name: "Bombay Cafe Map", url: SITE_URL },
      mainEntity: { "@type": "ItemList", itemListElement: EDITIONS.map((e, i) => ({ "@type": "ListItem", position: i + 1, name: e.title, url: `${SITE_URL}/blog/${e.slug}` })) } },
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Bombay Cafe Map", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "The Sit Report", item: `${SITE_URL}/sit-report` }] },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQS.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
  ];
  return (
    <main className="min-h-dvh bg-ink px-6 py-8 text-paper sm:px-10">
      {ld.map((o, i) => <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(o) }} />)}
      <div className="mx-auto max-w-2xl">
        <div className="flex items-center justify-between gap-4">
          <Link href="/" className="wa-mono -my-2 py-2 text-paper/65 transition-colors hover:text-paper">← Bombay Cafe Map</Link>
          <ThemeToggle />
        </div>
        <h1 className="font-display mt-6 text-[clamp(1.8rem,4vw,2.4rem)] font-medium leading-tight">The Sit Report: a free weekly Mumbai cafe newsletter</h1>
        <p className="mt-4 text-[15px] leading-relaxed text-paper/75">
          The Sit Report is a free weekly email from Bombay Cafe Map. Every Thursday it picks one theme and ranks Mumbai cafes for it on wifi, power, noise and seating, using scored and cited data, so you know where your next great work day will happen.
        </p>
        <Subscribe />
        <h2 className="font-display mt-12 text-[20px] font-medium tracking-tight">What is in each edition</h2>
        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[14px] leading-relaxed text-paper/65">
          <li>A new theme every week, from dependable wifi to old Bombay hideouts to the best cafes in a single neighbourhood.</li>
          <li>The top picks with their scores and what has been published about them.</li>
          <li>New cafes added to the map that week.</li>
        </ul>
        <h2 className="font-display mt-9 text-[20px] font-medium tracking-tight">Past editions</h2>
        {EDITIONS.length ? (
          <ul className="mt-3 space-y-2 text-[14px] leading-relaxed text-paper/65">
            {EDITIONS.map((e) => (
              <li key={e.slug}><span className="wa-mono mr-2 text-paper/55">No. {e.no} · {e.date}</span><Link href={`/blog/${e.slug}`} className="underline hover:text-paper">{e.title}</Link></li>
            ))}
          </ul>
        ) : <p className="mt-3 text-[14px] text-paper/65">The first edition is on its way.</p>}
        <h2 className="font-display mt-9 text-[20px] font-medium tracking-tight">Frequently asked questions</h2>
        <div className="mt-4 space-y-5">
          {FAQS.map((f) => (
            <div key={f.q}><h3 className="text-[15.5px] font-medium">{f.q}</h3><p className="mt-1.5 text-[14px] leading-relaxed text-paper/65">{f.a}</p></div>
          ))}
        </div>
      </div>
    </main>
  );
}
