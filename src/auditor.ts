import fs from "node:fs";
import path from "node:path";

export type Severity = "critical" | "high" | "medium" | "low";
export interface Finding { file: string; line: number; rule: string; severity: Severity; message: string; fix: string; }
export interface AuditReport { scannedFiles: number; totalFindings: number; bySeverity: Record<Severity, number>; findings: Finding[]; }

const SKIP_DIRS = new Set([".git", "node_modules", "dist", "build", ".venv", ".next"]);
const TARGET_EXTS = new Set([".html", ".htm", ".jsx", ".tsx", ".vue", ".svelte"]);

export function lintA11ySource(content: string, fileLabel = "Page.tsx"): Finding[] {
  const findings: Finding[] = [];
  const lines = content.split(/\r?\n/);

  lines.forEach((raw, idx) => {
    const lineNo = idx + 1;
    const trimmed = raw.trim();
    if (!trimmed || trimmed.startsWith("//") || trimmed.startsWith("<!--")) return;

    if (/<img\b[^>]*>/i.test(raw) && !/\balt\s*=/i.test(raw)) {
      findings.push({ file: fileLabel, line: lineNo, rule: "A11Y001-IMG-MISSING-ALT", severity: "high", message: "<img> element is missing an alt attribute (screen-reader WCAG 1.1.1 failure).", fix: 'Add descriptive alt="..." (or alt="" for purely decorative images).' });
    }
    if (/<(?:div|span)\b[^>]*(?:onClick|@click)\s*=/i.test(raw) && (!/\brole\s*=/i.test(raw) || !/\btabIndex\s*=/i.test(raw))) {
      findings.push({ file: fileLabel, line: lineNo, rule: "A11Y002-CLICKABLE-NON-INTERACTIVE", severity: "high", message: "Clickable <div>/<span> lacks semantic role and keyboard tabIndex.", fix: "Use a native <button type=\"button\"> or add role=\"button\" and tabIndex={0} with keyboard handlers." });
    }
    if (/<html\b[^>]*>/i.test(raw) && !/\blang\s*=/i.test(raw)) {
      findings.push({ file: fileLabel, line: lineNo, rule: "A11Y003-HTML-MISSING-LANG", severity: "medium", message: "<html> element omits lang attribute (WCAG 3.1.1 screen-reader language detection).", fix: 'Add lang="en" (or the appropriate BCP-47 language tag) to <html>.' });
    }
    const tabMatch = raw.match(/\btabIndex\s*=\s*\{?\s*['"]?([1-9]\d*)['"]?\s*\}?/i);
    if (tabMatch) {
      findings.push({ file: fileLabel, line: lineNo, rule: "A11Y004-POSITIVE-TABINDEX", severity: "medium", message: `Positive tabIndex=${tabMatch[1]} disrupts natural keyboard focus order.`, fix: "Use tabIndex={0} or natural DOM order instead of positive tabIndex values." });
    }
    if (/<a\b[^>]*target\s*=\s*['"]_blank['"][^>]*>/i.test(raw) && !/\brel\s*=\s*['"][^'"]*noopener/i.test(raw)) {
      findings.push({ file: fileLabel, line: lineNo, rule: "A11Y005-TARGET-BLANK-NO-NOOPENER", severity: "medium", message: '<a target="_blank"> lacks rel="noopener noreferrer" (reverse tabnabbing risk).', fix: 'Add rel="noopener noreferrer" to external target="_blank" links.' });
    }
        if (/<input\b[^>]*>/i.test(raw) && !/type\s*=\s*['"]hidden['"]/i.test(raw) && !/\b(?:aria-label|aria-labelledby|id|placeholder)\s*=/i.test(raw)) {
      findings.push({ file: fileLabel, line: lineNo, rule: "A11Y007-INPUT-MISSING-LABEL", severity: "high", message: "<input> element has no id, aria-label, or aria-labelledby for screen readers.", fix: 'Associate a <label htmlFor="..."> or add aria-label="...".' });
    }
    if (/<(?:video|audio)\b[^>]*\bautoPlay\b/i.test(raw) && !/\bmuted\b/i.test(raw)) {
      findings.push({ file: fileLabel, line: lineNo, rule: "A11Y008-AUTOPLAY-UNMUTED-MEDIA", severity: "medium", message: "Auto-playing <video>/<audio> without muted attribute disrupts screen readers (WCAG 1.4.2).", fix: "Add the muted attribute or remove autoPlay." });
    }
if (/<button\b[^>]*>\s*<\/button>/i.test(raw) && !/aria-label/i.test(raw)) {
      findings.push({ file: fileLabel, line: lineNo, rule: "A11Y006-EMPTY-BUTTON-NO-LABEL", severity: "high", message: "Empty <button> element lacks visible text or aria-label.", fix: 'Add an accessible aria-label="..." or visible button label.' });
    }
  });

  return findings;
}

export function buildReport(findings: Finding[], scannedFiles: number): AuditReport {
  const bySeverity: Record<Severity, number> = { critical: 0, high: 0, medium: 0, low: 0 };
  for (const f of findings) bySeverity[f.severity]++;
  return { scannedFiles, totalFindings: findings.length, bySeverity, findings };
}

export function auditPath(targetPath: string): AuditReport {
  const abs = path.resolve(targetPath);
  const stat = fs.statSync(abs);
  const files: string[] = [];
  if (stat.isFile()) files.push(abs);
  else {
    const walk = (dir: string) => {
      for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
        if (SKIP_DIRS.has(e.name)) continue;
        const full = path.join(dir, e.name);
        if (e.isDirectory()) walk(full);
        else if (e.isFile() && TARGET_EXTS.has(path.extname(e.name).toLowerCase())) files.push(full);
      }
    };
    walk(abs);
  }
  const baseDir = stat.isDirectory() ? abs : path.dirname(abs);
  const findings: Finding[] = [];
  for (const fp of files.sort()) {
    findings.push(...lintA11ySource(fs.readFileSync(fp, "utf8"), path.relative(baseDir, fp) || path.basename(fp)));
  }
  return buildReport(findings, files.length);
}

export function buildDemoReport(): AuditReport {
  const demo = `<html>
  <body>
    <img src="/logo.png" />
    <div onClick={submitForm}>Submit</div>
    <input tabIndex="5" />
    <a href="https://example.com" target="_blank">Docs</a>
    <button></button>
  </body>
</html>`;
  return buildReport(lintA11ySource(demo, "src/Page.tsx"), 1);
}
