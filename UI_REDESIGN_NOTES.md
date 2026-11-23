# UI redesign notes

## Scope

Modified the existing PT Djarum BTL scorecard source without replacing its scoring rules or export workflow. Main changes include:

1. `src/App.tsx` — cleaner corporate shell, header, tabs, page context, form sheet, default light theme, local-date handling.
2. `src/index.css` — reusable design tokens using Steel Blue `#317CB3`, black primary typography `#000000`, light backgrounds, consistent field borders and responsive layout.
3. `src/components/ui/ProgressStepper.tsx` — compact, semantic step indicator with active/completed states.
4. `src/components/ui/ChoiceCard.tsx` — accessible choice selection without glowing cards or extra pill badges.
5. Input, date, select, textarea, metric, chart and button primitives — consistent sizing, interactive focus and neutral palette.
6. The three workflow screens — simplified spacing, scorecard KPI surfaces and chart color semantics.

## Verification

- TypeScript typechecking: **PASSED** using `tsc -b` (available TypeScript compiler).
- Full Vite build and browser rendering: **NOT VERIFIED in this environment**. Uploaded dependencies contain Windows-specific native packages. The Linux environment could not download replacement native packages. Run `npm ci && npm run build` on your machine.
- Business logic: left intact. CSV export and data entry still need a manual browser smoke test after local installation.

## Manual smoke test

1. Run `npm ci` and `npm run dev`.
2. Confirm light initial theme and optional dark toggle.
3. Change date, PIC, community, location and visit purpose.
4. Enter score/evidence, then navigate between steps.
5. Check both Bonding-only and DCS Program routes.
6. Verify CSV download and printing on the final step.
7. Inspect the form at desktop, tablet and phone widths.

No dependencies added.
