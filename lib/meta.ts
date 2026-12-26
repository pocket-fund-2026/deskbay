// Search results show about 70 characters of title and 120-160 of description.

/** Drops the layout's " · Bombay Cafe Map" suffix when it would push the title past 70. */
export const pageTitle = (title: string) => (`${title} · Bombay Cafe Map`.length > 70 ? { absolute: title } : title);

/** Over 160 is cut at a whole word; under 120 takes the page's own extra sentences, in order, while they fit. */
export function fitDesc(base: string, extras: string[] = []): string {
  let out = base.length > 160 ? `${base.slice(0, base.lastIndexOf(" ", 159)).replace(/[\s,;:—-]+$/, "")}…` : base;
  for (const e of extras) {
    if (out.length >= 120) break;
    if (out.length + 1 + e.length <= 160) out += ` ${e}`;
  }
  return out;
}
