import { describe, it, expect } from "vitest";
import { sectionMap, splitLead } from "../lib/sectionMap";

describe("section picture", () => {
  it("makes labelled branches from headings and bullets", () => {
    const m = sectionMap("## Vessels\n- **Aorta**: the largest artery\n- **Vein**: returns blood\n\n## Steps\n1. First it fills\n2. Then it empties");
    expect(m.map((g) => g.title)).toEqual(["Vessels", "Steps"]);
    expect(m[0].items[0]).toEqual({ label: "Aorta", note: "the largest artery" });
    expect(m[1].ordered).toBe(true);
  });
  it("uses table rows and plain paragraphs", () => {
    const m = sectionMap("## Angles\n| Angle | Level |\n|---|---|\n| Superior | T2 |\n\n## Story\nThe scapula is a flat bone. It covers ribs two to seven.");
    expect(m[0].items[0]).toEqual({ label: "Superior", note: "Level: T2" });
    expect(m[1].items.length).toBe(2);
  });
  it("keeps the build-up note and artwork above the picture", () => {
    const [lead, rest] = splitLead("> **Build up.** Start here.\n\n![a](/media/x)\n\n## Heading\ntext");
    expect(lead).toContain("/media/x");
    expect(rest.startsWith("## Heading")).toBe(true);
  });
});
