import { goldenValley } from "../content/golden-valley";
import { GameSession } from "../domain/game";

export const demoPassword = "art-demo";
export const inactivityMs = 15 * 60 * 1000;
export type Completion = Readonly<{
  runId: string;
  title: string;
  score: number;
  skips: number;
  completedAt: number;
  integrity?: number;
  clueAccuracy?: number;
}>;
type Profile = { displayName: string; history: Completion[] };

function historyPrefix(name: string) {
  return `art-conservator:history:v1:${JSON.stringify(name)}:`;
}

function readRecord(raw: string | null, runId: string): Completion | null {
  try {
    const record: Completion | null = JSON.parse(raw ?? "null");
    if (
      record?.runId === runId &&
      typeof record.title === "string" &&
      typeof record.score === "number" &&
      Number.isFinite(record.score) &&
      typeof record.skips === "number" &&
      Number.isSafeInteger(record.skips) &&
      typeof record.completedAt === "number" &&
      Number.isFinite(new Date(record.completedAt).getTime())
    ) {
      return record;
    }
  } catch {
    // An unreadable record does not prevent loading other results.
  }
  return null;
}

export class DemoStore {
  #profiles = new Map<string, Profile>();
  #active: {
    key: string;
    password: string;
    deadline: number;
    game: GameSession;
  } | null = null;

  constructor(
    private readonly now = Date.now,
    private readonly historyStorage?: () => Storage,
  ) {}

  signIn(name: string, password: string) {
    const key = name.trim();
    if (!key || password !== demoPassword) return false;
    const profile = this.#profiles.get(key) ?? {
      displayName: key,
      history: [],
    };
    this.#loadHistory(key, profile);
    this.#profiles.set(key, profile);
    this.#active = {
      key,
      password: demoPassword,
      deadline: this.now() + inactivityMs,
      game: this.#newGame(),
    };
    return true;
  }

  #newGame() {
    return new GameSession(
      goldenValley,
      crypto.getRandomValues(new Uint32Array(4)).join("-"),
    );
  }

  #loadHistory(name: string, profile: Profile) {
    try {
      const storage = this.historyStorage?.();
      if (!storage) return;
      const prefix = historyPrefix(name);
      const records = new Map(profile.history.map((run) => [run.runId, run]));
      for (let index = 0; index < storage.length; index++) {
        const key = storage.key(index);
        if (!key?.startsWith(prefix)) continue;
        const record = readRecord(
          storage.getItem(key),
          key.slice(prefix.length),
        );
        if (record) records.set(record.runId, record);
      }
      profile.history = [...records.values()].sort(
        (first, second) => second.completedAt - first.completedAt,
      );
    } catch {
      // Keep the current tab's history when storage is unavailable.
    }
  }
  signOut() {
    this.#active = null;
  }
  expire(now = this.now()) {
    if (!this.#active || now < this.#active.deadline) return false;
    this.signOut();
    return true;
  }
  activity() {
    const now = this.now();
    if (this.expire(now) || !this.#active) return false;
    this.#active.deadline = now + inactivityMs;
    return true;
  }
  get game() {
    this.expire();
    return this.#active?.game ?? null;
  }
  get #profile() {
    this.expire();
    return this.#active ? this.#profiles.get(this.#active.key) : undefined;
  }
  get displayName() {
    return this.#profile?.displayName ?? null;
  }
  get history(): readonly Completion[] {
    return this.#profile?.history.map((record) => ({ ...record })) ?? [];
  }
  get latestCompletion(): Completion | null {
    const record = this.#profile?.history[0];
    return record ? { ...record } : null;
  }

  rename(name: string) {
    const profile = this.#profile;
    if (!profile || !name.trim()) return false;
    profile.displayName = name.trim();
    return true;
  }
  changePassword(current: string, next: string, confirmation: string) {
    this.expire();
    if (
      !this.#active ||
      current !== this.#active.password ||
      !next.trim() ||
      next !== confirmation
    )
      return false;
    this.#active.password = next;
    return true;
  }
  restart() {
    this.expire();
    if (this.#active) this.#active.game = this.#newGame();
  }
  apply() {
    return this.#play((game) => game.apply());
  }
  skipLayer() {
    return this.#play((game) => game.skipLayer());
  }
  #play(action: (game: GameSession) => ReturnType<GameSession["apply"]>) {
    const game = this.game;
    if (!game) return "unavailable";
    const result = action(game);
    if (result === "complete") this.recordCompletion();
    return result;
  }
  recordCompletion() {
    const profile = this.#profile;
    const active = this.#active;
    if (
      !profile ||
      !active?.game.complete ||
      profile.history.some((record) => record.runId === active.game.runId)
    )
      return false;
    const { game, key } = active;
    const record = {
      runId: game.runId,
      title: game.painting.title,
      score: game.score,
      skips: game.skips,
      completedAt: this.now(),
      integrity: game.integrity,
      clueAccuracy: game.attempts
        ? Math.round((game.correctMoves / game.attempts) * 100)
        : 0,
    };
    profile.history.unshift(record);
    try {
      this.historyStorage?.().setItem(
        historyPrefix(key) + record.runId,
        JSON.stringify(record),
      );
    } catch {
      // The result is still available in memory for this tab.
    }
    return true;
  }
}
