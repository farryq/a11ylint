import { describe, expect, it } from "vitest";
import { buildDemoReport } from "../src/auditor.js";
import { renderSarif } from "../src/reporter.js";

describe("a11ylint", () => {
  it("catches missing img alt, clickable div, missing html lang, positive tabIndex, target=_blank & empty button", () => {
    const rep = buildDemoReport();
    const rules = new Set(rep.findings.map((f) => f.rule));
    expect(rules.has("A11Y001-IMG-MISSING-ALT")).toBe(true);
    expect(rules.has("A11Y002-CLICKABLE-NON-INTERACTIVE")).toBe(true);
    expect(rules.has("A11Y003-HTML-MISSING-LANG")).toBe(true);
    expect(rules.has("A11Y004-POSITIVE-TABINDEX")).toBe(true);
    expect(rules.has("A11Y005-TARGET-BLANK-NO-NOOPENER")).toBe(true);
    expect(rules.has("A11Y006-EMPTY-BUTTON-NO-LABEL")).toBe(true);
    expect(JSON.parse(renderSarif(rep)).version).toBe("2.1.0");
  });
});
