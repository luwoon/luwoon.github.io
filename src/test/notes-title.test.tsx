import { QueryClient } from "@tanstack/react-query";
import { createMemoryHistory, createRouter, RouterProvider } from "@tanstack/react-router";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";

// The site title is the way home from any drill-down screen, so clicking it
// must land on the bare landing page with every topic filter cleared.
describe("Site title link", () => {
  it("returns to the home page with no search params when clicked from a topic screen", async () => {
    const history = createMemoryHistory({ initialEntries: ["/?topic=life"] });
    const router = createRouter({
      routeTree,
      history,
      context: { queryClient: new QueryClient() },
    });

    render(<RouterProvider router={router} />);

    const title = await screen.findByRole("link", { name: "Lu Woon's Digital Garden" });
    fireEvent.click(title);

    await waitFor(() => expect(router.state.location.pathname).toBe("/"));
    expect(router.state.location.searchStr).toBe("");
  });
});
