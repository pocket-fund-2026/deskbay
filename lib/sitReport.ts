import raw from "@/data/sit-report.json";
import type { BlogPost } from "@/lib/blog";

/** One weekly Sit Report edition. Written by /root/bride-stores/cafe_weekly.py; scores are read live from the cafe data. */
export type Edition = {
  no: number;
  slug: string;
  date: string;
  title: string;
  description: string;
  answer: string;
  topic: string;
  heroAlt: string;
  cafes: { slug: string; note: string }[];
  faqs: { q: string; a: string }[];
  guide?: { slug: string; label: string } | null;
};

export const EDITIONS = (raw as Edition[]).slice().sort((a, b) => b.no - a.no);
export const EDITION_POSTS: BlogPost[] = EDITIONS.map((e) => ({
  slug: e.slug, title: e.title, description: e.description, date: e.date, readingTime: "3 min read",
}));
export const getEdition = (slug: string) => EDITIONS.find((e) => e.slug === slug);
