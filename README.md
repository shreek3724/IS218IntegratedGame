# Art Conservator

**[Play Art Conservator on GitHub Pages](https://shreek3724.github.io/IS218IntegratedGame/)** — enter any nickname and the demo password `art-demo`.

Restore Golden Valley, download the finished painting as a PNG, and review completed runs in Restoration History. See the [V4 specification](SPECV4-Submission.md), [recorded test results](TEST-RESULTS.md), and [latest UI update](https://github.com/shreek3724/IS218IntegratedGame/issues/6).

Project Record: https://github.com/shreek3724/IS218-Review-1-Plan-Creative-Game/blob/main/project_record.md

I built Art Conservator as a playable simulation and hosted it on GitHub Pages so players, recruiters, and anyone interested can try it easily. It runs entirely in the browser with no backend, using SvelteKit and TypeScript to produce a static site that GitHub Pages can host.

## Run locally

Use Node.js 24 and npm. Run `npm ci` and `npm run dev` for the development site.

To verify the production build and project Pages path:

```sh
export PAGES_BASE_PATH=/IS218IntegratedGame
npm run build
npm run preview
```

Open `http://localhost:4173/IS218IntegratedGame/` or the [live preview](https://shreek3724.github.io/IS218IntegratedGame/). Enter a nickname and the displayed demo password, close the tutorial, and use each layer's note to restore Golden Valley. Try **Download PNG** on Results, then explore replay, History, and Profile. Refreshing or closing the tab ends the demo session. Completed rounds stay in browser storage and reappear when you sign in with the same nickname in the same browser profile.

## Checks and deployment

Run `npm run format:check`, `npm run lint`, `npm run check`, and `npm run test:unit`. After building, install Chromium with `npx playwright install chromium`, then run `npm run test:e2e` and `npm run test:a11y` with the same base path. Stop any manually started preview before running browser tests.

To use a compatible local Chromium executable instead of downloading one, set `PLAYWRIGHT_CHROMIUM_PATH` for both browser checks.

Set the repository’s **Settings → Pages → Source** to **GitHub Actions**. Pull requests verify without publishing; passing pushes to `main` deploy. The workflow defaults to `/<repository-name>` for project Pages and `/` for user or organization Pages. Set the repository Actions variable `PAGES_BASE_PATH` to `/` for a custom domain, or supply the required mount path. Use the same environment variable for local builds.

## Improve & Handoff Section

See the Canvas submission on Review 4 for additional details on the peer review, design decisions, verification, or information you may need or want.

- [Game link](https://shreek3724.github.io/IS218IntegratedGame/)
- [Game repository](https://github.com/shreek3724/IS218IntegratedGame)
- [Peer feedback issue #7](https://github.com/shreek3724/IS218IntegratedGame/issues/7)

My peer wanted an easier-to-find tutorial close button, a more prominent layer objective, and an integrity bar that changes smoothly from green to yellow to red. They also found that scrolling between the painting and Apply Solvent interrupted gameplay.

I moved the tutorial X to the top-right, matched the layer objective to the bold **Current note** text, and enlarged the integrity bar and percentage. The bar now transitions from green at 100% through yellow at 50% to red at 0%. I moved Apply Solvent above Tools and added double-clicking a cell as a shortcut. [Changes documented in issue #7](https://github.com/shreek3724/IS218IntegratedGame/issues/7#issuecomment-7293410718)

Formatting, lint, type checks, and the production build passed, along with 8 unit tests and 8 Playwright tests, including an Axe accessibility check. Browser tests covered the desktop and mobile layouts, the live objective count, the integrity colors, and one treatment per double-click. [Tutorial and HUD CI](https://github.com/shreek3724/IS218IntegratedGame/actions/runs/46523140707) · [Solvent controls CI](https://github.com/shreek3724/IS218IntegratedGame/actions/runs/46527282482)

My peer played the game again after the changes, confirmed the results, and was satisfied with the updates.
