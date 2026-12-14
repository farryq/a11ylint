import { describe, expect, it } from "vitest";
import { lintA11ySource } from "../src/auditor.js";

describe("a11ylint v0.2.0 rules", () => {
  it("flags A11Y007-INPUT-MISSING-LABEL and A11Y008-AUTOPLAY-UNMUTED-MEDIA", () => {
    const f = lintA11ySource('<input type="text" />\n<video src="/demo.mp4" autoPlay />\n', "Form.tsx");
    expect(f.some((x) => x.rule === "A11Y007-INPUT-MISSING-LABEL")).toBe(true);
    expect(f.some((x) => x.rule === "A11Y008-AUTOPLAY-UNMUTED-MEDIA")).toBe(true);
  });
});
