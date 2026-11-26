# Art Conservator · V4 Static Game Build Specification

## Handoff instructions

This is the complete implementation contract for building Art Conservator from scratch. Follow the phases in order and wait for owner approval at each gate. Use §4.1 to request any missing screen references before styling.

## 1. Goal

Build a polished, public, single-player Art Conservator game that runs entirely from a GitHub Pages URL.

```text
Demo sign-in with sign-in name and the password shown on screen
→ play a restoration puzzle
→ clear layers in order
→ see Results and record the completed run
→ view Restoration History, download PNG, or play again
→ edit the profile or sign out and return to the same history
```

GitHub Pages serves static files. The active sign-in and each demo player’s completed history live in browser memory for the open page. See §5 for their lifetimes and §7 for tests. No real accounts, backend, API, database, multiplayer, or persistent browser storage.

### User Stories and Acceptance Checks

| User story                                                                                      | Simple acceptance check                                                                                                                                                                                                          |
| ----------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| As a new player, I want instructions before I start restoring the painting.                     | Start a restoration. The tutorial blocks interaction with the board. Press Escape and confirm it stays open, then click **X** and confirm the board is playable.                                                                 |
| As a player mixing solvent, I want to see how much is left and avoid exceeding 100%.            | Set Water to 70% and confirm the game says to add 30 percentage points. Enter 80% Oil and confirm it adjusts to 30%, Water and Acid stay unchanged, and the progress bar reaches 100%.                                           |
| As a player who makes a mistake, I want feedback and a chance to recover.                       | Apply solvent with the wrong tool. Confirm the game reports the wrong tool, integrity drops from 100% to 90%, and the artwork stays the same. Switch to the correct tool and confirm the square clears.                          |
| As a player who finishes the puzzle, I want to see my result, save the painting, or play again. | Complete all 36 treatments correctly and confirm Results shows 100/100. Use **Download PNG** to save the restored painting. Select **Play again** and confirm the tutorial reopens and the board starts with zero cleared cells. |

## 2. Technology

- SvelteKit + TypeScript
- Static build with `@sveltejs/adapter-static`
- GitHub Pages + GitHub Actions deployment
- HTML5 Canvas for original painting artwork and restoration effects
- Svelte components for screens and controls
- Pure TypeScript game engine for rules and scoring
- Playwright for browser tests
- Vitest for unit tests
- ESLint, Prettier, TypeScript strict mode, and `svelte-check`

The existing Flask project from a different repo remains untouched as reference/coursework. The Pages game does not depend on it or use it. Do not concern yourself with flask or the past project as you build.

### Why We Chose These Technologies

- **SvelteKit and TypeScript** provide reusable screens and typed game rules. The rules run independently of the interface so they can be tested on their own.
- **HTML5 Canvas** draws the painting and reveals restored cells. Svelte controls handle player input and provide keyboard access.
- **SvelteKit’s static adapter and GitHub Pages** publish the game as static files. The game runs in the browser without a backend or database, and GitHub Actions runs the release checks before deployment.
- **Vitest** checks the game rules and scoring. **Playwright** checks the full player journey in a browser, including keyboard play and the phone layout.

### Static-hosting constraints

- Use SvelteKit as a static browser application only; use `@sveltejs/adapter-static`.
- In GitHub Actions, pass the correct GitHub Pages base path into the production
  build: default to `/<repository-name>` for a project Pages site, and use `/`
  for a user/organization Pages site or custom domain. Document the override.
- Prerender the required public views as static files, so their direct URLs and
  browser refresh work on GitHub Pages without a server fallback.
- Do not create SvelteKit server routes, API endpoints, form actions, server-side rendering requirements, databases, secrets, or environment-dependent gameplay.
- The published site must consist only of static files that run in the visitor's browser.
- The final game must work on a direct visit to the GitHub Pages URL and after browser refresh. A direct visit or refresh of a signed-in view without an active session loads the static route and sends the player to sign-in.

## 3. Simple architecture

```text
Svelte screens
  ├─ Demo sign-in
  ├─ Game screen and Results
  ├─ Restoration History and Profile
  └─ Sign-out and expiry

Game engine
  └─ checks every move, controls layer progression, calculates score

Painting definitions
  └─ describe each painting, clues, solutions, layers, and visual effects

Canvas renderer
  └─ draws original artwork and removes restored layers
```

GameSession owns gameplay state. The in-memory store tracks the active sign-in (player key, demo credential, and inactivity deadline) separately from the player profiles and completion records held for the lifetime of the page. The UI renders state and dispatches actions. Canvas draws the artwork.

### Required source structure

```text
src/lib/domain/       GameSession, validation, scoring, types
src/lib/content/      Painting definitions and content validation
src/lib/rendering/    Canvas artwork and layer overlays
src/lib/components/   Reusable Svelte UI components
src/lib/stores/       In-memory sign-in, player profiles, histories, and game view state
src/routes/           Sign-in, game, results, history, and profile views
tests/unit/           Engine, score, and content-definition tests
tests/e2e/            Playwright player-journey and accessibility tests
```

Keep the game engine free of Svelte, DOM, Canvas, and browser-storage code.

## 4. Game rules and future growth

Each painting is defined through data:

- Painting title and original Canvas artwork
- Any number of ordered layers
- Layer type: surface dirt, overpaint, aged varnish, or future types
- Cells or masks covered by each layer
- Required tool and solvent mix
- Player-facing clues
- Visual overlay effect
- Integrity penalty rules

```text
Player chooses cell + tool + mixture
→ engine checks active-layer rules
→ correct move clears that cell
→ incorrect move reduces integrity
→ clearing all cells unlocks the next layer
→ clearing all layers completes the painting
```

Golden Valley starts with three layers. A test painting will use four layers to prove the game is not limited to three.

### Golden Valley official configuration

Use a 4 × 4 grid. Coordinates are zero-indexed `x,y`, where `0,0` is the
top-left cell. Every configured mixture totals 100%. Integrity starts at 100;
an invalid move costs 10 integrity points.

| Order | Layer        | Target cells                             | Tool        | Mixture water/oil/acid | Visual treatment                                      |
| ----- | ------------ | ---------------------------------------- | ----------- | ---------------------- | ----------------------------------------------------- |
| 1     | Surface Dirt | Every cell: `0-3,0-3`                    | `swab`      | `70/30/0`              | Dark dusty film fades from each cleared cell.         |
| 2     | Overpaint    | Centre cells: `1,1`, `2,1`, `1,2`, `2,2` | `brush`     | `20/70/10`             | Muddy corrective paint fades to reveal the landscape. |
| 3     | Aged Varnish | Every cell: `0-3,0-3`                    | `heat_lamp` | `10/20/70`             | Amber/yellow veil fades from each cleared cell.       |

Golden Valley has 36 required valid treatments: 16 Surface Dirt, 4 Overpaint,
and 16 Aged Varnish. On the final correct cell of each layer, automatically
activate the next layer and update its title, clues, and objectives. On the
final correct cell of Aged Varnish, show the results screen immediately.

**Surface Dirt clues**

- The outer film is loose and dry. Begin with the gentlest treatment.
- Keep acid out of this first mixture.
- Use seven parts water to three parts oil.
- Treat the whole canvas with a soft swab.

**Overpaint clues**

- A later repair hides the heart of the landscape.
- The solution is oil-led, but a small acidic note is needed.
- Use two parts water, seven parts oil, and one part acid.
- Use the brush on the four centre cells.

**Aged Varnish clues**

- The final amber veil covers the entire landscape.
- This treatment is acid-led, warmed carefully with a heat lamp.
- Use one part water, two parts oil, and seven parts acid.
- Treat every canvas cell.

### Solvent controls

- Give Water, Oil, and Acid fixed 0–100% sliders with one-point steps and
  matching whole-number fields. Initialize all three values to 0. Editing
  either control updates its matching control immediately and leaves the
  other solvents' values and slider scales unchanged.
- Truncate typed decimals toward zero and clamp the edited value from 0 to
  100 minus the sum of the other two solvents. For example, with 70% water
  and 0% acid, entering 80% oil sets oil to 30%. At a combined 100%, further
  increases have no effect and decreases remain available. Apply the same cap
  to slider and typed input.
- Show a labeled **Mixture progress** bar from 0 to 100 and display the
  current total as a percentage. Below 100%, show “Add N percentage points.”
  Use “Add 1 percentage point.” when one point remains. At 100%, show
  “Maximum mixture total is 100%.” and show “Mixture ready.” if all three
  fields contain valid values.
- A blank field counts as zero toward the displayed total and its slider
  displays zero. If the displayed total is 100% with any field blank, show
  “Enter 0 for any blank solvent.”
- Enable **Apply Solvent** only after the player selects a cell and a tool
  and fills all three fields with values totaling exactly 100%. The active
  layer's rules still determine whether the selected treatment succeeds.

### Required engine behavior

- `GameSession` is the sole owner of live game state: active layer, selected cell, selected tool, solvent mixture, cleared cells, integrity, attempts, correct moves, and completion.
- Painting and layer definitions are immutable data; the UI must not contain painting-specific validation rules.
- A move is valid only when the active layer includes the selected cell, the three mixture values total exactly 100%, and its configured tool and mixture match exactly.
- A valid move clears only that active-layer cell. A repeated, wrong-cell, wrong-tool, or wrong-mixture move is invalid and applies the configured integrity penalty.
- A layer completes only when all of its target cells are cleared. The next layer then becomes active automatically, and the UI immediately updates its name, clues, and objectives.
- Integrity never drops below zero. At zero integrity, the player may continue and finish the painting; the integrity portion of the final score is zero. Keep **Restart Painting** available as an optional choice that resets the active painting.
- Final score is `round((integrity × 0.60) + (clueAccuracy × 0.40))`, where clue accuracy is `correct moves ÷ attempts × 100`.

### 4.1 Owner visual references

The owner supplies visual inspiration for Sign-in, Game, Results, Restoration History, and Profile, including desktop and mobile expectations, palette, typography, and art mood. Before styling a screen, check what the owner already supplied and ask for any missing reference or direction needed for that screen. Use the references to guide the aesthetic while preserving the layouts and accessibility requirements in this spec. Foundation, engine, and functional interface work can begin before styling references are available.

## 5. Demo session, profile, and Restoration History

- **Sign-in.** Show the shared default demo password `art-demo` next to the password field on every visit to sign-in. Require a non-blank sign-in name. Trim surrounding whitespace and match the trimmed name case-sensitively as the player key. Match the password exactly. On failure, show an accessible error and allow retry. After valid sign-in, reuse the matching player profile or create one with that name and empty History. Start a fresh board for either player.
- **Profile.** Provide **Edit Profile** from signed-in views. A non-blank display-name edit updates the player profile across sign-ins in the open page. The original sign-in name remains the lookup key and the history stays attached to it. **Change Demo Password** requires the current password, a non-blank new password, and exact confirmation. Show accessible feedback. The change authorizes subsequent password changes during the active sign-in.
- **Restoration History.** Provide a link from Results and make History reachable during the session so the player can see the empty state before completing a run. List only the signed-in player’s completed runs, newest first, with painting title, final score, and completion time. Keep a separate typed completion record containing the run ID and those fields. When a run completes, insert its record once using the run ID. Revisiting Results cannot add another entry. Play again starts a new run with a fresh ID and preserves history. Restart Painting discards the unfinished run, starts a fresh run, and leaves previous records intact.
- **Sign-out, expiry, and refresh.** Sign-out and expiry return to sign-in and clear the active sign-in, changed demo password, game, and Results. Each player’s profile and completed history remain available through their original sign-in name. Refresh or tab closure clears all player profiles and histories along with the active state.
- **Inactivity expiry.** The deadline is 15 minutes after sign-in or the last signed-in pointer, keyboard, or input interaction. Expire at or after the deadline. Check on a timer, when the tab becomes visible again, and before processing an interaction so a late interaction cannot revive an expired session. Return to sign-in and announce that the session expired.
- **Data handling.** Accept nicknames and demo credentials only. Anyone who knows a player’s sign-in name can open that player’s history in the same page using the displayed password. This is a simulation of account switching. Keep player data in memory and generate PNG downloads locally. Do not send player data or images to a server or use cookies, persistent browser storage, or live analytics.

### 5.1 Future options

The public release contains one replayable painting. Painting definitions and completion records are separate so more hand-authored paintings can be added later. Candidate future metrics are restoration completion rate, tutorial dismissal rate, and incorrect treatment rate by layer. Any future analytics integration requires a separate update to the data-handling rules.

## 6. Development phases

### Phase 1 — Foundation

- Create the static SvelteKit project.
- Configure static GitHub Pages output, the production base path, prerendered
  public views, and the GitHub Actions deployment workflow.
- Add formatting, linting, type checking, unit testing, and browser testing.

### Phase 2 — Game data and engine

- Define the painting and layer data structure.
- Write the matching unit tests before or alongside each game-engine rule.
- Build the pure game engine and the separate active sign-in and per-player history state in §5.
- Implement valid/invalid moves, integrity, score, layer order, completion, and sign-out state.
- Design a clearly labeled internal four-layer test painting with its own configuration; it proves extensibility and is not a second public game unless the owner later approves it.
- Implement the approved Golden Valley configuration above.

### Phase 3 — Playable interface

- Write the matching browser/E2E test before or alongside each player-facing flow.
- Build the functional interface first using reusable Svelte components.
- Build demo sign-in, Game, Results, History, Profile, replay, sign-out, and expiry. Before styling any screen, request missing owner references per §4.1.
- Build clearly named buttons and sliders, typed percentage fields for solvent
  values, visible keyboard focus, keyboard canvas-cell selection, and clear
  status messages for correct moves, incorrect moves, and unlocked layers.

#### Tutorial and game screen layout

Show a modal whenever the player enters the Game screen with an active
restoration, including after **Play again**. Block interaction with the game
until the player activates the visible **X** button. Give the button the
accessible name “Close instructions” and support keyboard activation. Keep
the modal open when the player presses Escape or clicks the backdrop.

Use the exact heading **How to Play!** and these five instructions:

1. Read the Note
2. Mix the Solvent from the Note
3. Click on a Square, and then Click Apply Solvent. If the solvent is correct, it will be cleaned, if incorrect, no visual change will occur.
4. For every wrong move, the painting integrity degrades, as seen in the progress bar.
5. After all cleaning is done per applicable cell per layer, the painting restoration is complete!

Place the **Painting integrity** progress bar and its percentage immediately
below the painting title and above the canvas. In the treatment controls,
show restoration progress, **Current note**, the reminder “Select a cell and
a tool before applying solvent.”, then the tool choices and solvent controls.
Keep the reminder visible after the player selects both a cell and a tool.

### Phase 4 — Original artwork and Canvas effects

- Create original Canvas-rendered painting artwork.
- Render grime, overpaint, and varnish overlays from layer data.
- Reveal the painting cell by cell after successful moves.
- Support mouse and keyboard canvas interaction.
- Add PNG export.
- Keep Canvas as a visual layer only: all important state, clues, progress, and feedback must also be available as semantic HTML text.

### Phase 5 — Quality and release

- Run all automated checks.
- Verify the full player journey manually.
- Deploy successful `main` builds to GitHub Pages.

### 6.1 Phase gates and owner review

Complete one phase at a time. After each phase, stop and wait for the project
owner to approve the next phase. Do not begin later-phase work without explicit
approval, even if it appears straightforward.

| Completed phase | Required review point                  | What the owner can test                                                                                                                                  |
| --------------- | -------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Phase 1         | Static deployment and tooling work.    | Open a minimal SvelteKit app at the GitHub Pages URL; confirm direct loading, refresh, base path, and CI checks. This is not gameplay yet.               |
| Phase 2         | Engine rules and content fixture work. | Review unit tests for gameplay, four-layer support, and §5 session rules. This is not the finished player UI.            |
| Phase 3         | Complete playable flow works.          | Demo sign-in, restoration, Results, replay, Profile, expiry, and switching between players with separate histories. This is the first complete gameplay-loop demo. |
| Phase 4         | Full visual game experience works.     | Original Canvas artwork, visual layer removal, keyboard interaction, and PNG export.                                                                     |
| Phase 5         | Release candidate is verified.         | Run the full public game journey and confirm every required CI check passes.                                                                             |

At each gate, report: changes made; tests run and their result; unrun checks;
the URL or local steps to try the phase; what the owner should verify; and any
owner decision required before the next phase. At the Phase 3 gate, report which screen references were used and any still outstanding.

Treat “Do Phase N” as approval for that phase only. Read this spec, check the repository and, for Phase 2 onward, review the prior gate in `TEST-RESULTS.md`, then complete and report the requested phase. Stop at its gate and wait for approval of the next phase.

## 7. Minimum automated test plan

### Unit tests

- Painting definitions are valid.
- Golden Valley matches its approved cells, tools, mixtures, clue text, integrity penalty, and 36-treatment total.
- Valid moves clear the correct active-layer cell.
- Invalid or repeated moves reduce integrity correctly.
- Integrity reaching zero does not prevent completion; restart remains optional and the final score reflects zero integrity.
- Layers unlock only in order.
- A four-layer painting completes correctly.
- Final score uses 60% integrity and 40% clue accuracy.
- **Demo credentials and profile:** Reject an incorrect sign-in password, blank or whitespace-only names or new passwords, wrong current passwords, and mismatched confirmations. Accept a valid name edit and password change, verify the new password authorizes the next change, and preserve the original sign-in key and its history on rename.
- **History:** Verify the empty state data, record fields, and newest-first order. Submit the same completed run ID twice and verify one entry. A second completed run adds a second entry. Restarting an unfinished run adds none. Verify completions are recorded and retrieved only under the active player key.
- **Session lifecycle:** Check just before and at the inactivity deadline, verify timely activity extends it, and verify late activity cannot revive it. Sign-out and expiry clear active state and restore the default credential while retaining both players’ histories. A fresh page starts with an empty player store.
- Mixture validation requires three whole percentages from 0 to 100 that total exactly 100%.

### Browser/E2E tests

- **Golden Valley full restoration gameplay loop:** demo sign-in → select `swab` and make `70/30/0` → clear all 16 Surface Dirt cells → automatically see Overpaint clues → select `brush` and make `20/70/10` → clear its 4 centre cells → automatically see Aged Varnish clues → select `heat_lamp` and make `10/20/70` → clear all 16 cells → immediately see Results and verify a score of 100 and a matching History entry.
- Direct static site load and refresh of each required public view work from the deployed GitHub Pages URL without a server. Signed-in views without a live session return to sign-in.
- **Demo sign-in and profile:** As a new player, see the correct password on the sign-in screen, enter a wrong one, verify the error, and retry successfully with the displayed password. Rename the player and verify the updated name in signed-in views and confirm the existing History entries are still present. Verify blank name rejection, wrong current password rejection, and confirmation mismatch. Change the demo password, then verify the old password fails and the new one works when authorizing another change.
- **Player switching:** Player A completes a run, edits their display name, changes the demo password, and signs out. In the same tab, Player B signs in with the displayed default, sees empty History and a fresh board, completes a run, and signs out. A signs back in with their original sign-in name and the displayed default, sees their updated display name and only their own run, and starts with a fresh board. Return as B and verify only B’s run appears.
- **Expiry and refresh:** With a controlled clock, verify activity extends the deadline and expiry clears the active game and shows a sign-in message, including when returning to an inactive tab after the deadline. Sign back in with the displayed default and verify the completed run remains and the board is fresh. With completed runs for two players in one tab, refresh and verify both players sign in with the displayed default and have empty histories.
- **History and replay:** Verify the empty state, then complete a run and inspect its title, score, and time from Results. Revisit Results and confirm the entry count is stable. Complete a replay and confirm the new entry is first. Restart an unfinished run and confirm the count stays the same.
- Invalid move → feedback and integrity loss → recovery → lower final score.
- Keyboard canvas play and PNG download. In Phase 4, verify a correct move visibly reveals the treated cell, a wrong move leaves artwork unchanged, and the PNG contains the restored artwork.
- Verify that the tutorial blocks interaction with the game, that Escape and
  backdrop clicks leave it open, that X can dismiss it by mouse or keyboard,
  and that **Play again** opens it again.
- At 390 px viewport width, verify that the integrity bar is above the canvas
  and that the reminder is between **Current note** and the tools. Select a
  cell and a tool and confirm the reminder stays visible.
- Verify that all three sliders keep their 0–100 ranges and stay synchronized
  with their own fields. With 70% water, enter 80% oil and verify it becomes
  30%, while water stays at 70% and acid stays at 0%. At 100%, verify slider
  increases have no effect, then lower oil by one point and use the acid
  slider to fill the remaining point.
- Verify that mixture progress starts at 0%, shows the remaining percentage
  points below 100%, and shows the maximum-total note at 100%. Verify
  **Apply Solvent** stays disabled for a blank field or a missing cell or
  tool selection, even when the progress bar is full.
- Run accessibility scans on sign-in, the open tutorial, the game board
  after dismissal, Results, Restoration History, and Profile.
- Production build works under the GitHub Pages URL path and makes no backend/API requests.
- Verify no player name, demo credential change, game state, or history is read from or written to browser storage.

## 8. Required CI checks

Every pull request and `main` build runs:

```text
Prettier format check
→ ESLint
→ TypeScript strict check + svelte-check
→ Vitest unit tests
→ production static build
→ Playwright E2E tests
→ Axe accessibility tests
→ GitHub Pages deploy only when everything passes
```

The deployment workflow must run the checks before deployment. Pull requests
must run checks but must not publish to GitHub Pages.

After every local or CI verification run, append the date and time, command or workflow, expected and observed outcomes, pass/fail status, and any unrun checks to `TEST-RESULTS.md`. At intermediate phase gates, run all checks applicable to the implemented scope and list later-phase checks as unrun. Run foundation checks in Phase 1, rule and session unit tests in Phase 2, functional browser and accessibility checks in Phase 3, artwork and PNG checks in Phase 4, and the full suite and deployed-site smoke checks in Phase 5.

## 9. Definition of done

The first release is complete when:

- Anyone can play it from the public GitHub Pages URL.
- The game has no backend dependency.
- The game uses no server route, API call, database, secret, cookie, or `localStorage`.
- Demo sign-in with the visible password hint, Profile, History across player switches, and all §5 session rules pass their acceptance checks.
- A player can complete the full restoration loop: create the correct solvent, choose the correct tool, apply it to clear every required cell in the active layer, automatically receive the next layer’s clues and objectives, and repeat until all layers are complete.
- Golden Valley has a correct multi-layer restoration puzzle.
- Incorrect moves have meaningful consequences.
- The Canvas visibly reveals the restored artwork.
- Results, replay, and PNG download work.
- The engine supports a painting with more than three layers.
- Keyboard and screen-reader support work.
- All required tests pass before deployment.

## 10. Implementation standards

- **Design and efficiency:** Use SOLID, object-oriented, and design-pattern principles selectively when they make the code clearer, safer, easier to test, or easier to extend. Preserve useful existing patterns when extending code. Prefer the simplest readable solution that meets the requirement; do not add classes, abstractions, dependencies, or patterns only for their own sake. Reuse existing components, utilities, tests, and assets where appropriate. Work efficiently, but never reduce required testing, verification, accessibility, or code quality merely to save time, tokens, credits, or compute.
- Use TypeScript strict mode; do not use `any` for game-domain state.
- Use immutable painting definitions and typed IDs for tools, layer types, cells, and paintings.
- Prefer pure functions for validation and scoring. Keep Canvas, downloads, routing, and UI events at the application boundary.
- Use `const` by default, clear names, named exports for domain modules, and small focused files.
- Treat lint, formatting, type, unit, E2E, and accessibility failures as release blockers.
- Keep dependencies minimal. Add a dependency only when it directly supports SvelteKit, testing, accessibility, formatting, linting, or static deployment.

## 11. Fresh-chat start checklist

1. Read this specification fully. Use it as the build contract for a new or existing project.
2. Check for supplied visual references. Ask the owner for missing references before styling each affected screen (§4.1).
3. Scaffold the static SvelteKit application and verify a GitHub Pages-compatible production build before building gameplay.
4. Add tooling and make all required CI checks pass on a minimal static page.
5. Write each acceptance test before or alongside the feature it verifies; do not postpone the Section 7 tests until the end.
6. Follow the §6 phases and owner approval gates. Build the engine, Golden Valley data, session rules, and the four-layer fixture before the functional interface, then add Canvas effects and PNG export.
7. Add E2E and accessibility tests for the complete simulated player journey.
8. Record every verification run in `TEST-RESULTS.md`, including date, time, checks run, result, and unrun checks.
9. Deploy only after every required check passes.
