import { expect, test } from "vitest";
import { splitBody } from "../lib/splitBody";

test("parts keep every line, in order", () => {
  const body = Array.from({ length: 40 }, (_, i) => (i % 10 ? `line ${i} of the text` : `## Heading ${i}`)).join("\n");
  const parts = splitBody(body, 3);
  expect(parts).toHaveLength(3);
  expect(parts.join("\n").replace(/## Continued\n/g, "")).toBe(body);
});
