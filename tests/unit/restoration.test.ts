import { expect, test } from "vitest";
import {
  goldenValley,
  validPainting,
} from "../../src/lib/content/golden-valley";
import {
  GameSession,
  validMixture,
  type Painting,
} from "../../src/lib/domain/game";
import {
  DemoStore,
  demoPassword,
  inactivityMs,
} from "../../src/lib/stores/demo";

const fixture = {
  id: "internal-four-layer",
  title: "Internal four-layer fixture",
  size: 1,
  layers: [
    { ...goldenValley.layers[0], cells: ["0,0"] },
    { ...goldenValley.layers[1], cells: ["0,0"] },
    { ...goldenValley.layers[2], cells: ["0,0"] },
    { ...goldenValley.layers[0], title: "Test fourth layer", cells: ["0,0"] },
  ],
} as const satisfies Painting;

function mix(game: GameSession, parts: readonly (number | null)[]) {
  for (const index of [0, 1, 2] as const) game.setSolvent(index, 0);
  for (const index of [0, 1, 2] as const) game.setSolvent(index, parts[index]);
}

function finish(game: GameSession, apply = () => game.apply()) {
  for (const [index, layer] of game.painting.layers.entries()) {
    if (index < game.layerIndex) continue;
    expect(game.layerIndex).toBe(index);
    game.tool = layer.tool;
    mix(game, layer.mixture);
    for (const cell of layer.cells) {
      if (game.isCleared(index, cell)) continue;
      game.cell = cell;
      const result = apply();
      expect(["cleared", "layer-complete", "complete"]).toContain(result);
    }
  }
  expect(game.complete).toBe(true);
}

test("approved content and four-layer progression", () => {
  expect(validPainting(goldenValley)).toBe(true);
  expect(validPainting(fixture)).toBe(true);
  expect(
    goldenValley.layers.map(({ tool, mixture, cells, penalty }) => [
      tool,
      mixture,
      cells.length,
      penalty,
    ]),
  ).toEqual([
    ["swab", [70, 30, 0], 16, 10],
    ["brush", [20, 70, 10], 4, 10],
    ["heat_lamp", [10, 20, 70], 16, 10],
  ]);
  expect(goldenValley.layers[1].cells).toEqual(["1,1", "2,1", "1,2", "2,2"]);
  expect(goldenValley.layers.map(({ clues }) => clues)).toMatchSnapshot();
  for (const [painting, moves] of [
    [goldenValley, 36],
    [fixture, 4],
  ] as const) {
    const game = new GameSession(painting, "run-1");
    finish(game);
    expect([game.correctMoves, game.score]).toEqual([moves, 100]);
  }
});

test("invalid treatments do not clear cells; integrity floors at zero", () => {
  const game = new GameSession(goldenValley, "run-1");
  game.cell = "4,4";
  game.tool = "brush";
  expect(game.apply()).toBe("wrong-cell");
  game.cell = "0,0";
  expect(game.apply()).toBe("wrong-tool");
  game.tool = "swab";
  expect(game.apply()).toBe("wrong-mixture");
  expect(game.isCleared(0, game.cell)).toBe(false);
  mix(game, [70, 30, 0]);
  expect(game.apply()).toBe("cleared");
  expect(game.apply()).toBe("repeated");
  expect(game.integrity).toBe(60);
  expect(game.score).toBe(44);
  for (let attempt = 0; attempt < 8; attempt++) game.apply();
  finish(game);
  expect([game.integrity, game.attempts, game.score]).toEqual([0, 48, 30]);
});

test("mixtures require three whole percentages totaling 100", () => {
  expect(validMixture([70, 30, 0])).toBe(true);
  expect(validMixture([70, 30, null])).toBe(false);
  expect(validMixture([70.5, 29.5, 0])).toBe(false);
  expect(validMixture([101, -1, 0])).toBe(false);
  expect(validMixture([70, 20, 0])).toBe(false);
  const game = new GameSession(goldenValley, "run-1");
  mix(game, [70, 80, 5]);
  expect(game.mixture).toEqual([70, 30, 0]);
});

test("profile changes preserve the original key and completed runs", () => {
  let now = 10;
  const store = new DemoStore(() => now);
  expect(store.signIn(" ", demoPassword)).toBe(false);
  expect(store.signIn("Ada", "wrong")).toBe(false);
  expect(store.signIn(" Ada ", demoPassword)).toBe(true);
  expect(store.history).toEqual([]);
  expect(store.rename(" ")).toBe(false);
  expect(store.rename("Conservator")).toBe(true);
  expect(store.changePassword("wrong", "new", "new")).toBe(false);
  expect(store.changePassword(demoPassword, " ", " ")).toBe(false);
  expect(store.changePassword(demoPassword, "new", "mismatch")).toBe(false);
  expect(store.changePassword(demoPassword, "new", "new")).toBe(true);
  expect(store.changePassword(demoPassword, "next", "next")).toBe(false);
  expect(store.changePassword("new", "next", "next")).toBe(true);
  const originalRun = store.game!.runId;
  finish(store.game!, () => store.apply());
  expect(store.recordCompletion()).toBe(false);
  expect(store.history).toEqual([
    {
      runId: originalRun,
      title: "Golden Valley",
      score: 100,
      skips: 0,
      completedAt: 10,
      integrity: 100,
      clueAccuracy: 100,
    },
  ]);
  store.restart();
  store.restart();
  expect(store.history).toHaveLength(1);
  now++;
  const secondRun = store.game!.runId;
  finish(store.game!, () => store.apply());
  expect(store.history.map(({ runId }) => runId)).toEqual([
    secondRun,
    originalRun,
  ]);
  store.signOut();
  expect(store.game).toBeNull();
  expect(store.signIn("Ada", "next")).toBe(false);
  expect(store.signIn("ada", demoPassword)).toBe(true);
  expect(store.history).toEqual([]);
  const otherRun = store.game!.runId;
  finish(store.game!, () => store.apply());
  expect(store.history.map(({ runId }) => runId)).toEqual([otherRun]);
  store.signIn("Ada", demoPassword);
  expect(store.displayName).toBe("Conservator");
  expect(store.history.map(({ runId }) => runId)).toEqual([
    secondRun,
    originalRun,
  ]);
  expect(store.game?.attempts).toBe(0);
});

test("expiry extends only before the deadline and retains both histories in memory", () => {
  let now = 0;
  const store = new DemoStore(() => now);
  for (const name of ["Ada", "Bea"]) {
    store.signIn(name, demoPassword);
    finish(store.game!, () => store.apply());
  }
  store.changePassword(demoPassword, "temporary", "temporary");
  now = inactivityMs - 1;
  expect(store.expire()).toBe(false);
  expect(store.activity()).toBe(true);
  now += inactivityMs;
  expect(store.activity()).toBe(false);
  expect(store.game).toBeNull();
  expect(store.history).toEqual([]);
  expect(store.signIn("Bea", "temporary")).toBe(false);
  for (const name of ["Ada", "Bea"]) {
    store.signIn(name, demoPassword);
    expect(store.history).toHaveLength(1);
  }
  const fresh = new DemoStore();
  fresh.signIn("Bea", demoPassword);
  expect(fresh.history).toEqual([]);
});
