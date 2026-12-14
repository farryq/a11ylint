# a11ylint

Zero-dependency local **HTML/JSX/TSX/Vue Accessibility (WCAG) Static Auditor** — catches missing `img alt`, clickable `<div>`/`<span>` without role/tabIndex, missing `<html lang>`, positive `tabIndex`, unsafe `target="_blank"`, and unlabeled `<button>` with SARIF 2.1.0, Baseline PR Diffing, `--staged`, and `action.yml`.

```bash
npx @farryq/a11ylint --demo
npx @farryq/a11ylint src/ --sarif --output a11ylint.sarif
```

## License
MIT
