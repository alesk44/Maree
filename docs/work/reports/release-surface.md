# Release surface report

## Outcome

The unfinished assistant prototype has been moved from `public/assistant/` to `docs/work/prototypes/assistant/`. The prototype and its simulated local assistant behavior remain available as documentation material, outside the public asset tree. No authentication or AI behavior was added.

`src/lib/store.ts` was **not removed**: source search confirmed active imports from `src/components/ui-bits.tsx`, `src/lib/maree-api.ts`, `src/lib/shared-market.ts`, `src/routes/catalogue.tsx`, and `src/routes/espace-pecheur.tsx`. Its types/constants are used by live application paths, so removing it would break the app. These are shared domain types, not the old browser demo store.

The existing assistant service worker test was updated to load the retained prototype worker from its documentation location and now asserts that `public/assistant` is absent and `public/maree-jersey-logo.png` remains present. Existing worker behavior tests were retained.

## Checks

Bun 1.4.5 was used. `bun install --frozen-lockfile` completed successfully (524 packages installed); the lockfile was not changed.

- Focused test: `bun run test src/test/assistant-service-worker.test.ts` — exit 0; 1 file, 7 tests passed.
- Full suite: `bun run test` — exit 1; 6 files passed, 1 failed, 33 tests passed. `src/test/app-routing.test.tsx` fails during module initialization because `src/lib/supabase.ts` reports “Supabase is not configured for this environment.” No environment or secret files were read and no external service was contacted.
- Production build: `bun run build` — exit 0; Vite/Nitro Cloudflare-module build completed.
- Output inspection: `.output/public/assistant` does not exist; `.output/public/maree-jersey-logo.png` exists. The explicit preview banner remains in `src/routes/__root.tsx` (`Maquette de démonstration…`).

The build generated a change in `src/routeTree.gen.ts`; it was restored immediately. It is not part of this change.

## Files in scope

- `public/assistant/**` — moved out of public assets.
- `docs/work/prototypes/assistant/**` — retained prototype files.
- `src/test/assistant-service-worker.test.ts` — adjusted test location and publication assertions.
- `docs/work/reports/release-surface.md` — this report.

## Limits

The full test suite remains blocked by missing Supabase configuration for the routing test. The surface change itself is verified by the focused test and successful production build. No database, remote project, provider, deployment, or email service was used.
