# Art Conservator

**[Play Art Conservator on GitHub Pages](https://shreek3724.github.io/IS218IntegratedGame/)** — enter any nickname and the demo password `art-demo`.

Restore Golden Valley, download the finished painting as a PNG, and review completed runs in Restoration History. See the [V4 specification](SPECV4-Submission.md), [recorded test results](TEST-RESULTS.md), and [latest UI update](https://github.com/shreek3724/IS218IntegratedGame/issues/6).

Project Record: https://github.com/shreek3724/IS218-Review-1-Plan-Creative-Game/blob/main/project_record.md

## Run locally

Use Node.js 24 and npm. Run `npm ci` and `npm run dev` for the development site.

To verify the production build and project Pages path:

```sh
export PAGES_BASE_PATH=/IS218IntegratedGame
npm run build
npm run preview
```

Open `http://localhost:4173/IS218IntegratedGame/` or the [live preview](https://shreek3724.github.io/IS218IntegratedGame/). Enter a nickname and the displayed demo password, close the tutorial, and use each layer's note to restore Golden Valley. Try **Download PNG** on Results, then explore replay, History, and Profile. Refreshing clears the demo session and history.

## Checks and deployment

Run `npm run format:check`, `npm run lint`, `npm run check`, and `npm run test:unit`. After building, install Chromium with `npx playwright install chromium`, then run `npm run test:e2e` and `npm run test:a11y` with the same base path. Stop any manually started preview before running browser tests.

To use a compatible local Chromium executable instead of downloading one, set `PLAYWRIGHT_CHROMIUM_PATH` for both browser checks.

Set the repository’s **Settings → Pages → Source** to **GitHub Actions**. Pull requests verify without publishing; passing pushes to `main` deploy. The workflow defaults to `/<repository-name>` for project Pages and `/` for user or organization Pages. Set the repository Actions variable `PAGES_BASE_PATH` to `/` for a custom domain, or supply the required mount path. Use the same environment variable for local builds.
