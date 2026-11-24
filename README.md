# PT Djarum BTL — Scorecard Kunjungan

React + TypeScript + Vite implementation for field visit scoring and reusable form controls. The UI has been refined to a restrained, enterprise-friendly design while preserving the original scorecard workflow and calculations.

## Brand palette

| Use | Value |
| --- | --- |
| Primary accent | Steel Blue `#317CB3` |
| Primary text | Black `#000000` (light mode) |
| Page background | `#F6F8FA` |
| Form/surface | `#FFFFFF` |
| Subtle blue surface | `#EAF3FB` |
| Borders | `#E2E7EB` |
| Secondary text | `#64717E` |

Core tokens and component styles are in `src/index.css`. Dark mode remains available via the theme toggle for accessibility, with text colors inverted for contrast; light mode is always the initial state.

## What is included

- Step 1 — Visit information, Bonding evaluation (60/40 weighting)
- Step 2 — DCS Program evaluation, conditional by visit purpose, supports N/A scoring
- Step 3 — Review and submit; the report is saved to Google Sheets via Apps Script and shows a reference number
- Interactive component catalog
- Responsive, accessible inputs, choice cards, date picker, score selector and stepper

The score calculations, branching logic, preset data and other existing functionality are preserved. **The Submit button saves the report to Google Sheets** (Apps Script endpoint configured in `src/lib/googleSheets.ts`); there is no CSV export, so submit only real visit reports, not test entries.

## Run locally

Requirements: Node.js compatible with Vite 8, npm.

```bash
npm ci
npm run dev
```

Open the local URL shown by Vite. To check production build:

```bash
npm run build
npm run lint
```

The ZIP intentionally excludes `node_modules` and previous `dist/` output. Install dependencies on the operating system where the app will run.

## Main design changes

- Simplified top bar, brand lockup, page heading and compact stepper
- Steel Blue used only for meaningful emphasis and selection
- Exact black for primary text in light theme
- Unified fields, labels, cards, chart colors, focus and error states
- Removed gradient treatments, glow borders and excess glass layers
- Maintained dark theme as an optional mode instead of inheriting the system dark preference by default

See `UI_REDESIGN_NOTES.md` for scope and validation notes.
