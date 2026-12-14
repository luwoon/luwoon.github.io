// Quote collections live in src/quotes as .md files. Each Markdown bullet is
// one quote; headings, blank lines and other prose are ignored.
const files = import.meta.glob("../quotes/**/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

export function parseQuotes(raw: string): string[] {
  return raw
    .split(/\r?\n/)
    .map((line) => line.match(/^\s*[-*+]\s+(.+?)\s*$/)?.[1])
    .filter((quote): quote is string => Boolean(quote));
}

export const quotes: string[] = Object.entries(files)
  .sort(([a], [b]) => a.localeCompare(b))
  .flatMap(([, raw]) => parseQuotes(raw));

export function randomQuoteIndex(
  length: number,
  current = -1,
  random: () => number = Math.random,
): number {
  if (length <= 1) return 0;
  if (current < 0 || current >= length) return Math.floor(random() * length);

  const next = Math.floor(random() * (length - 1));
  return next >= current ? next + 1 : next;
}
