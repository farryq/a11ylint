import { describe, expect, it } from "vitest";
import { computeContrastRatio, lintA11ySource, meetsWcagAA } from "../src/auditor.js";

describe("a11ylint v0.3.0 rules & WCAG contrast helpers", () => {
  it("flags missing <title> and untitled <iframe>", () => {
    const html = "<html><head><meta charset='utf-8'></head><body><iframe src='https://x.test'></iframe></body></html>";
    const findings = lintA11ySource(html, "index.html");
    expect(findings.some((f) => f.rule === "A11Y009-MISSING-DOCUMENT-TITLE")).toBe(true);
    expect(findings.some((f) => f.rule === "A11Y010-IFRAME-MISSING-TITLE")).toBe(true);
  });

  it("computes WCAG 2.1 contrast ratios accurately", () => {
    expect(computeContrastRatio("#000000", "#ffffff")).toBe(21);
    expect(meetsWcagAA("#000000", "#ffffff")).toBe(true);
    expect(meetsWcagAA("#999999", "#ffffff")).toBe(false);
    expect(meetsWcagAA("#767676", "#ffffff")).toBe(true);
  });
});
