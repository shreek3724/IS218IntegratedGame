import { goldenValley } from "../content/golden-valley";
import { GameSession } from "../domain/game";

export const demoPassword = "art-demo";
export const inactivityMs = 15 * 60 * 1000;
export type Completion = Readonly<{
  runId: number;
  title: string;
  score: number;
  skips: number;
  completedAt: number;
}>;
type Profile = { displayName: string; history: Completion[] };

export class DemoStore {
  #profiles = new Map<string, Profile>();
  #active: {
    key: string;
    password: string;
    deadline: number;
    game: GameSession;
  } | null = null;
  #nextRun = 0;

  constructor(private readonly now = Date.now) {}

  signIn(name: string, password: string) {
    const key = name.trim();
    if (!key || password !== demoPassword) return false;
    if (!this.#profiles.has(key))
      this.#profiles.set(key, { displayName: key, history: [] });
    this.#active = {
      key,
      password: demoPassword,
      deadline: this.now() + inactivityMs,
      game: this.#newGame(),
    };
    return true;
  }

  #newGame() {
    return new GameSession(goldenValley, ++this.#nextRun);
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
    const game = this.#active?.game;
    if (
      !profile ||
      !game?.complete ||
      profile.history.some((record) => record.runId === game.runId)
    )
      return false;
    profile.history.unshift({
      runId: game.runId,
      title: game.painting.title,
      score: game.score,
      skips: game.skips,
      completedAt: this.now(),
    });
    return true;
  }
}
