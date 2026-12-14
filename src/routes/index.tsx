import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Shuffle } from "lucide-react";
import { z } from "zod";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { notes, countBy } from "@/lib/notes";
import { quotes, randomQuoteIndex } from "@/lib/quotes";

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
    <Link to="/" search={search} className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-5 py-2 text-sm text-foreground transition-all hover:-translate-y-0.5 hover:border-primary hover:text-primary">
      {label}
      <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">{count}</span>
    </Link>
  );
}

function Back({ label, search }: { label: string; search?: S }) {
  return <Link to="/" search={search ?? {}} className="mb-8 inline-block text-sm text-muted-foreground hover:text-foreground">← {label}</Link>;
}

function RandomQuote() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    setIndex(randomQuoteIndex(quotes.length));
  }, []);

  const quote = quotes[index] ?? quotes[0];
  if (!quote) return null;

  return (
    <section aria-label="Random quote" className="mx-auto mt-8 max-w-xl">
      <blockquote
        key={index}
        aria-live="polite"
        aria-atomic="true"
        className="text-balance font-serif text-lg italic leading-relaxed text-foreground animate-in fade-in duration-300 md:text-xl"
      >
        “{quote}”
      </blockquote>
      <button
        type="button"
        onClick={() => setIndex((current) => randomQuoteIndex(quotes.length, current))}
        className="mt-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs text-muted-foreground transition-colors outline-hidden hover:text-primary focus-visible:ring-2 focus-visible:ring-ring"
        aria-label="Shuffle quote"
      >
        <Shuffle className="size-3.5" aria-hidden="true" />
        Shuffle
      </button>
    </section>
  );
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
      <h1 className="font-serif text-4xl tracking-tight text-foreground">Notes</h1>
      {!topic && !sub && !query && <RandomQuote />}
      <input
        value={q ?? ""}
        onChange={(e) => navigate({ to: ".", search: (p) => ({ ...p, q: e.target.value || undefined }), replace: true })}
        placeholder="Search notes…"
        aria-label="Search notes"
        className="mx-auto mt-6 block w-full max-w-sm rounded-full border border-border bg-transparent px-5 py-2 text-sm text-foreground outline-hidden placeholder:text-muted-foreground focus:border-primary"
      />
      <div key={key} className="mt-12 animate-in fade-in slide-in-from-bottom-2 duration-300">
        {query ? (
          <NoteList list={results} empty="No matching notes." />
        ) : sub && topic ? (
          <>
            <Back search={{ topic }} label={`Back to ${topic}`} />
            <h2 className="mb-6 text-sm uppercase tracking-widest text-foreground">{topic} / {sub}</h2>
            <NoteList list={notes.filter((n) => n.topic === topic && n.subtopic === sub)} empty="No notes here yet." />
          </>
        ) : topic ? (
          <>
            <Back label="Back to Topics" />
            <h2 className="mb-6 text-sm uppercase tracking-widest text-foreground">{topic}</h2>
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
          <Link to="/" search={{ note: n.slug }} className="flex items-center justify-between py-3 text-foreground hover:text-primary">
            <span>{n.title}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
