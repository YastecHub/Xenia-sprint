import { describe, it, expect } from "vitest";
import { existsSync } from "node:fs";
import rules from "../lib/pictureRules.json";
import { heroIcon, tiles, artOf, FALLBACK } from "../lib/sectionPicture";

describe("section pictures", () => {
  it("has a drawing file for every rule", () => {
    for (const [, icon] of rules as string[][]) expect(existsSync(`public/pic/${icon.replace(":", "-")}.svg`), icon).toBe(true);
    expect(existsSync(`public/pic/${FALLBACK}.svg`)).toBe(true);
  });
  it("picks from the title, then the notes", () => {
    expect(heroIcon("The liver")).toBe("hi-liver");
    expect(heroIcon("What you will learn", "The kidney filters. Each kidney has a nephron.")).toBe("hi-kidneys");
    expect(heroIcon("Zzz", "qqq")).toBe(FALLBACK);
  });
  it("labels small drawings from the notes", () => {
    const t = tiles("## Key points\n- **Heart**: pumps\n- **Lungs**: exchange gas", "hi-body");
    expect(t.map((x) => x.icon)).toEqual(["hi-heart-organ", "hi-lungs"]);
    expect(t[0].value).toBe("pumps");
  });
  it("finds existing artwork", () => { expect(artOf('![a](/media/ill-abc-l "c")')).toBe("/media/ill-abc-l"); });
});
