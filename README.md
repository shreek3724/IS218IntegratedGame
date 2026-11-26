# Art Conservator

Phase 1 is a static SvelteKit foundation, not a playable game. [V4 specification](SPECV4-Submission.md) is the implementation contract.

## Run locally

Use Node.js 24 and npm. Run `npm ci` and `npm run dev` for the development site.

To verify the production build and project Pages path:

```sh
export PAGES_BASE_PATH=/IS218IntegratedGame
npm run build
npm run preview
```

Open `http://localhost:4173/IS218IntegratedGame/`. The root, `game/`, `results/`, `history/`, and `profile/` are prerendered placeholders. Open each directly and refresh to verify routing.

## Checks and deployment

Run `npm run format:check`, `npm run lint`, `npm run check`, and `npm run test:unit`. After building, install Chromium with `npx playwright install chromium`, then run `npm run test:e2e` and `npm run test:a11y` with the same base path. Stop any manually started preview before running browser tests.

To use a compatible local Chromium executable instead of downloading one, set `PLAYWRIGHT_CHROMIUM_PATH` for both browser checks.

Set the repository’s **Settings → Pages → Source** to **GitHub Actions**. Pull requests verify without publishing; passing pushes to `main` deploy. The workflow defaults to `/<repository-name>` for project Pages and `/` for user or organization Pages. Set the repository Actions variable `PAGES_BASE_PATH` to `/` for a custom domain, or supply the required mount path. Use the same environment variable for local builds.
