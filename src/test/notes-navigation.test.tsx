import { QueryClient } from "@tanstack/react-query";
import { createMemoryHistory, createRouter, RouterProvider } from "@tanstack/react-router";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { notes } from "@/lib/notes";
import { routeTree } from "@/routeTree.gen";

afterEach(cleanup);

function open(path = "/") {
  const router = createRouter({
    routeTree,
    history: createMemoryHistory({ initialEntries: [path] }),
    context: { queryClient: new QueryClient() },
  });
  render(<RouterProvider router={router} />);
  return router;
}

describe("Two-level note navigation", () => {
  it("opens all notes in a topic directly, including notes in different subfolders", async () => {
    const router = open();
    fireEvent.click(await screen.findByRole("link", { name: /^Programming / }));
    await waitFor(() => expect(router.state.location.search).toEqual({ topic: "Programming" }));
    for (const note of notes.filter((n) => n.topic === "Programming")) {
      expect(await screen.findByRole("link", { name: note.title })).toBeInTheDocument();
    }
    expect(screen.queryByRole("link", { name: /^General / })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /^React / })).not.toBeInTheDocument();
  });

  it("returns from a reader to its topic list without a middle level", async () => {
    const note = notes.find((n) => n.topic === "Photography");
    if (!note) throw new Error("Photography note fixture missing");
    const router = open(`/?note=${encodeURIComponent(note.slug)}`);
    fireEvent.click(await screen.findByRole("link", { name: "← Back" }));
    await waitFor(() => expect(router.state.location.search).toEqual({ topic: "Photography" }));
    expect(await screen.findByRole("link", { name: note.title })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "← Back to Topics" })).toBeInTheDocument();
  });

  it("ignores a legacy subtopic parameter and shows the whole topic", async () => {
    open("/?topic=Programming&sub=React");
    const rustNote = notes.find((n) => n.topic === "Programming" && n.subtopic === "Rust");
    if (!rustNote) throw new Error("Rust note fixture missing");
    expect(await screen.findByRole("link", { name: rustNote.title })).toBeInTheDocument();
  });
});