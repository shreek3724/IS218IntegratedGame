import { createContext } from "svelte";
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
    get expired() {
      return expired;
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
