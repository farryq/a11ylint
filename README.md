# a11ylint

Zero-dependency local **HTML/JSX/TSX/Vue Accessibility (WCAG) Static Auditor** — catches missing `img alt`, clickable `<div>`/`<span>` without role/tabIndex, missing `<html lang>`, positive `tabIndex`, unsafe `target="_blank"`, and unlabeled `<button>` with SARIF 2.1.0, Baseline PR Diffing, `--staged`, and `action.yml`.

```bash
npx @farryq/a11ylint --demo
npx @farryq/a11ylint src/ --sarif --output a11ylint.sarif
```

## License
MIT


## Interactive Browser Companion (100% Offline)

Want to check WCAG AA/AAA color contrast ratios interactively in your browser?
- Try **[ContrastKit — 100% Offline WCAG Contrast Checker](https://color.qufengyu.com)**
- Full-stack repo audit: `npx @farryq/repoguard .`
