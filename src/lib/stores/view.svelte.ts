import { createContext } from "svelte";
import { goto } from "$app/navigation";
import { resolve } from "$app/paths";
import { DemoStore } from "./demo";

export function createView() {
  const store = new DemoStore(Date.now, () => localStorage);
  let revision = $state(0);
  let expired = $state(false);
  return {
    get game() {
      void revision;
      return store.game;
    },
    get name() {
      void revision;
      return store.displayName;
    },
    get history() {
      void revision;
      return store.history;
    },
    get latestCompletion() {
      void revision;
      return store.latestCompletion;
    },
    get expired() {
      return expired;
    },
    startRound() {
      const game = store.game;
      if (!game) return;
      if (
        !game.complete &&
        (game.attempts > 0 ||
          game.tool !== null ||
          game.cell !== null ||
          game.mixture.some((part) => part !== 0)) &&
        !window.confirm(
          "Start a new round? Your current round will be discarded.",
        )
      )
        return;
      if (!store.game) return;
      store.restart();
      revision++;
      void goto(resolve("/game"));
    },
    update<Result>(action: (session: DemoStore) => Result) {
      const result = action(store);
      revision++;
      return result;
    },
    check(activity = false) {
      if (store.expire()) {
        expired = true;
        revision++;
        return true;
      }
      if (activity) store.activity();
      return false;
    },
    signIn(name: string, password: string) {
      if (!store.signIn(name, password)) return false;
      expired = false;
      revision++;
      return true;
    },
  };
}

export const [getView, setView] =
  createContext<ReturnType<typeof createView>>();
