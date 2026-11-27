# Test results

## Phase 1 — Foundation

Review: open the static site root and the four placeholder views directly, then refresh. Confirm the configured base path and the passing checks before approving Phase 2.

Deferred: game rules and session tests (Phase 2), playable journeys and screen accessibility (Phase 3), artwork and PNG (Phase 4), full gameplay and release smoke checks (Phase 5).

- November 26, 2026, 5:00 p.m. EST — `npm install`: expected dependencies to install; failed because the sandbox could not resolve the npm registry. All verification checks were unrun in this attempt.
- November 26, 2026, 5:01 p.m. EST — Network retry: expected dependencies and Chromium to install; cancelled after slow registry metadata requests. Verification was unrun. Switched to the available dependency cache and Chromium.
- November 26, 2026, 5:04 p.m. EST — Foundation suite: expected all seven checks to pass. Format and lint passed; type check, Vitest, and build failed because the TypeScript config referenced the old SvelteKit defaults. Browser and Axe suites could not start without a build.
- November 26, 2026, 5:05 p.m. EST — Retried the foundation suite after updating the TypeScript config. Format, lint, types, Vitest (3 tests), and the production build passed. Playwright could not bind the sandboxed preview port; outside the sandbox it reached the preview but could not launch the missing Chromium revision. Axe was unrun in these attempts. The temporary npm setup did not include `npx`, so the browser download was retried via the local Playwright executable.
- November 26, 2026, 5:06 p.m. EST — `playwright install chromium --only-shell`: expected bundled Chromium to install; the CDN timed out and the retry was cancelled. Browser and Axe checks were unrun. CI still uses bundled Chromium.
- November 26, 2026, 5:09 p.m. EST — Foundation suite with installed Chrome: format, lint, types, Vitest, and build passed as expected. Browser locator checks failed because this Chrome lacked `checkVisibility`. Axe was unrun. Retried with cached Chromium.
- November 26, 2026, 5:11 p.m. EST — Expected formatting, lint, strict type/Svelte checks, route loading, reloads, and Axe to pass. `npm run format:check`, `npm run lint`, `npm run check`, `npm run test:e2e` (5/5), and `npm run test:a11y` (1/1) passed using the project base path and cached Chromium. The production build and Vitest had already passed in the preceding run. GitHub Actions and live Pages verification were pending push.
- November 26, 2026, 5:15 p.m. EST — [GitHub Actions run](https://github.com/shreek3724/IS218IntegratedGame/actions/runs/45903433030): expected clean `npm ci`, all seven foundation checks, and deployment to pass. Verify and deploy both passed. The redundant clean install in a local temporary directory was stopped after CI verified it.
- November 26, 2026, 5:15 p.m. EST — Live Pages `curl` smoke check: expected all five direct routes to return their prerendered headings and the client entry asset to resolve under the project path; all passed. Live browser refresh was not run; local Playwright covered reloads on all five routes.

## Phase 2 — Game Data and Engine

- November 27, 2026, 12:27 p.m. EST — Type/Svelte checks, `npm run test:unit -- -u`, lint, and the project-path build passed as expected; seeded the approved clue snapshot. Browser checks were not run on this pass.
- November 27, 2026, 12:28 p.m. EST — Expected the complete applicable local suite to pass. Format, lint, strict type/Svelte checks, Vitest (8/8), static build, foundation browser checks (5/5), and foundation Axe (1/1) passed.

Review: run `npm run test:unit` to verify Golden Valley, the internal four-layer fixture, scoring, and in-memory demo session rules. The public preview remains unchanged. Player-facing flows and accessibility are deferred to Phase 3, artwork and PNG to Phase 4, and release smoke checks to Phase 5. Approve Phase 3 to start the playable interface.

## Phase 3 — Playable Interface

- November 27, 2026, 12:34–12:36 p.m. EST — Expected type checks and lint to pass; early runs found SvelteKit route/import and lint configuration errors. After corrections, lint, Svelte/TypeScript, Vitest (8/8), and the project-path build passed. Browser and Axe checks were not part of those commands.
- November 27, 2026, 12:36 p.m. EST — Expected browser and Axe suites to pass. Three of four E2E journeys passed; the tutorial test incorrectly expected a background element to disappear from Playwright's role query. The Axe journey passed across all six screen states. Replaced the tutorial assertion with an actual focus-blocking check.
- November 27, 2026, 12:37–12:38 p.m. EST — Expected all Phase 3 checks to pass. Formatting, lint, Svelte/TypeScript, 8 unit tests, and the production build passed. An incorrect browser executable path blocked E2E and skipped Axe on the first attempt; the corrected retry passed all 4 E2E journeys and the 6-screen Axe scan.

Review: open the [Pages preview](https://shreek3724.github.io/IS218IntegratedGame/) after deployment and sign in with a nickname and the displayed demo password. Try the tutorial, three-layer restoration, Results, replay, History, and Profile. No owner visual references were used; desktop and mobile direction for all five screens is outstanding. This preview uses native controls and a functional button grid. Canvas artwork and PNG tests remain for Phase 4, and full release smoke tests for Phase 5.

## Phase 4 — Artwork and PNG Export

- November 27, 2026, 12:58 p.m. EST — History thumbnail follow-up: formatting, types, lint, static build, and targeted Playwright (2/2, including Axe) passed as expected. The History preview matched the Results image. Unit tests and unrelated browser journeys were not rerun.

- November 27, 2026, 12:49–12:51 p.m. EST — Expected all applicable local checks to pass. Formatting, lint, strict Svelte/TypeScript, 8 unit tests, project-path static build, 4 browser journeys, and the six-state Axe scan passed. The browser tests confirmed that a wrong treatment leaves the Canvas unchanged, a correct treatment reveals artwork, and the PNG matches the restored Canvas.

Review: in the [Pages preview](https://shreek3724.github.io/IS218IntegratedGame/), restore Golden Valley and download its PNG from Results. Check the painting and controls on desktop and mobile and confirm History still lists completed runs. The four owner mockups guided the palette, layout, and framing; Profile follows the shared theme. Full release verification remains for Phase 5.

## Phase 5 — Release Verification

- November 27, 2026, 1:09 p.m. EST — Expected the full local suite and public Pages browser suite to pass. Formatting, lint, types, 8 unit tests, static build, 4 local browser journeys, and Axe passed. Public Pages passed 4/5; the wrong-password alert check exposed a pre-hydration sign-in race.
- November 27, 2026, 1:11 p.m. EST — After gating sign-in until hydration, formatting, lint, types, 8 unit tests, static build, and all 5 local Playwright checks passed. The live rerun requires deployment of the fix.
- November 27, 2026, 1:14 p.m. EST — [Release CI and deployment](https://github.com/shreek3724/IS218IntegratedGame/actions/runs/46047712753) passed. Expected `PLAYWRIGHT_BASE_URL=https://shreek3724.github.io/IS218IntegratedGame/ npx playwright test` to pass against the deployed game; all 5 checks passed, including full restores at desktop and 390 px, direct routes and refresh, wrong-password feedback, keyboard controls, session expiry, History thumbnails, PNG contents, and Axe. A separate manual playthrough was not run in this pass.

## Restoration Controls — Issue 6

- November 27, 2026, 1:20 p.m. EST — Expected formatting, lint, types, static build, unit tests, and Playwright to pass. All passed (8 unit tests and 6 browser checks, including Axe). Verified Apply Solvent placement at 390 px and 1280 px, tool icons, and live mixture fill and color. Deployed-site checks were not run before push.
