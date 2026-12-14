import { describe, expect, it } from "vitest";

import { parseQuotes, randomQuoteIndex } from "@/lib/quotes";

describe("quotes", () => {
  it("reads each Markdown bullet as a quote", () => {
    const raw = "# Quotes\n\n- First quote\n* Second quote\n+ Third quote\n\nNot a quote";

    expect(parseQuotes(raw)).toEqual(["First quote", "Second quote", "Third quote"]);
  });

  it("chooses a different quote when shuffling", () => {
    for (let current = 0; current < 3; current += 1) {
      for (const randomValue of [0, 0.49, 0.99]) {
        const next = randomQuoteIndex(3, current, () => randomValue);
        expect(next).not.toBe(current);
        expect(next).toBeGreaterThanOrEqual(0);
        expect(next).toBeLessThan(3);
      }
    }
  });

  it("can initially choose any quote in the collection", () => {
    expect(randomQuoteIndex(3, -1, () => 0.99)).toBe(2);
  });
});
