// Notes live in src/notes as .md files. Topic/subtopic come from frontmatter
// (topic:, subtopic:) or fall back to the folder path src/notes/<topic>/<subtopic>/file.md.
const files = import.meta.glob("../notes/**/*.md", { query: "?raw", import: "default", eager: true }) as Record<string, string>;

export type Note = { slug: string; title: string; topic: string; subtopic: string; body: string };

function parse(path: string, raw: string): Note {
  const meta: Record<string, string> = {};
  let body = raw;
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (m) {
    body = raw.slice(m[0].length);
    for (const line of (m[1] ?? "").split(/\r?\n/)) {
      const kv = line.match(/^(\w+)\s*:\s*(.*)$/);
      if (kv && kv[1]) meta[kv[1]] = (kv[2] ?? "").trim().replace(/^["']|["']$/g, "");
    }
  }
  const parts = path.replace("../notes/", "").split("/");
  const file = (parts[parts.length - 1] ?? "note").replace(/\.md$/, "");
  const heading = body.match(/^#\s+(.+)$/m)?.[1];
  return {
    slug: parts.join("/").replace(/\.md$/, ""),
    title: meta["title"] ?? heading ?? file,
    topic: meta["topic"] ?? (parts.length > 1 ? parts[0] ?? "General" : "General"),
    subtopic: meta["subtopic"] ?? (parts.length > 2 ? parts[1] ?? "General" : "General"),
    body,
  };
}

export const notes: Note[] = Object.entries(files)
  .map(([p, raw]) => parse(p, raw))
  .sort((a, b) => a.title.localeCompare(b.title));

export function countBy(list: Note[], key: "topic" | "subtopic") {
  const map = new Map<string, number>();
  for (const n of list) map.set(n[key], (map.get(n[key]) ?? 0) + 1);
  return [...map.entries()].sort((a, b) => a[0].localeCompare(b[0]));
}
