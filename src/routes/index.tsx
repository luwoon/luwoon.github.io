import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { notes, countBy } from "@/lib/notes";

const searchSchema = z.object({
  topic: z.string().optional(),
  sub: z.string().optional(),
  note: z.string().optional(),
  q: z.string().optional(),
});

export const Route = createFileRoute("/")({
  validateSearch: searchSchema,
  head: () => ({
    meta: [
      { title: "Notes" },
      { name: "description", content: "A minimalist personal notes collection." },
      { property: "og:title", content: "Notes" },
      { property: "og:description", content: "A minimalist personal notes collection." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

type S = { topic?: string; sub?: string };
function Pill({ label, count, search }: { label: string; count: number; search: S }) {
  return (
    <Link to="/" search={search} className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-5 py-2 text-sm text-foreground transition-all hover:-translate-y-0.5 hover:border-foreground/50">
      {label}
      <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">{count}</span>
    </Link>
  );
}

function Back({ label, search }: { label: string; search?: S }) {
  return <Link to="/" search={search ?? {}} className="mb-8 inline-block text-sm text-muted-foreground hover:text-foreground">← {label}</Link>;
}

function Index() {
  const { topic, sub, note, q } = Route.useSearch();
  const navigate = Route.useNavigate();
  const current = note ? notes.find((n) => n.slug === note) : undefined;

  if (current) {
    return (
      <main className="mx-auto max-w-2xl px-6 py-16 animate-in fade-in duration-300">
        <Back search={{ topic: current.topic, sub: current.subtopic }} label="Back" />
        <article className="prose-notes">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{current.body}</ReactMarkdown>
        </article>
      </main>
    );
  }

  const query = (q ?? "").toLowerCase().trim();
  const results = query ? notes.filter((n) => (n.title + " " + n.body).toLowerCase().includes(query)) : [];
  const key = query ? "q" : sub ? `s-${sub}` : topic ? `t-${topic}` : "root";

  return (
    <main className="mx-auto max-w-3xl px-6 py-20 text-center">
      <h1>
        <Link to="/" search={{}} className="font-serif text-4xl tracking-tight text-foreground transition-colors hover:underline hover:underline-offset-8 hover:decoration-foreground/40">
          Notes
        </Link>
      </h1>
      <input
        value={q ?? ""}
        onChange={(e) => navigate({ to: ".", search: (p) => ({ ...p, q: e.target.value || undefined }), replace: true })}
        placeholder="Search notes…"
        aria-label="Search notes"
        className="mx-auto mt-6 block w-full max-w-sm rounded-full border border-border bg-transparent px-5 py-2 text-sm text-foreground outline-hidden placeholder:text-muted-foreground focus:border-foreground/40"
      />
      <div key={key} className="mt-12 animate-in fade-in slide-in-from-bottom-2 duration-300">
        {query ? (
          <NoteList list={results} empty="No matching notes." />
        ) : sub && topic ? (
          <>
            <Back search={{ topic }} label={`Back to ${topic}`} />
            <h2 className="mb-6 text-sm uppercase tracking-widest text-muted-foreground">{topic} / {sub}</h2>
            <NoteList list={notes.filter((n) => n.topic === topic && n.subtopic === sub)} empty="No notes here yet." />
          </>
        ) : topic ? (
          <>
            <Back label="Back to Topics" />
            <h2 className="mb-6 text-sm uppercase tracking-widest text-muted-foreground">{topic}</h2>
            <div className="flex flex-wrap justify-center gap-3">
              {countBy(notes.filter((n) => n.topic === topic), "subtopic").map(([s, c]) => (
                <Pill key={s} label={s} count={c} search={{ topic, sub: s }} />
              ))}
            </div>
          </>
        ) : (
          <div className="flex flex-wrap justify-center gap-3">
            {countBy(notes, "topic").map(([t, c]) => (
              <Pill key={t} label={t} count={c} search={{ topic: t }} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

function NoteList({ list, empty }: { list: typeof notes; empty: string }) {
  if (!list.length) return <p className="text-sm text-muted-foreground">{empty}</p>;
  return (
    <ul className="mx-auto max-w-md divide-y divide-border text-left">
      {list.map((n) => (
        <li key={n.slug}>
          <Link to="/" search={{ note: n.slug }} className="flex items-center justify-between py-3 text-foreground transition-colors hover:underline hover:underline-offset-4 hover:decoration-foreground/40">
            <span>{n.title}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
