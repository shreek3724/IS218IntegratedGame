<script lang="ts">
  import "./theme.css";
  import { onMount } from "svelte";
  import { goto } from "$app/navigation";
  import { resolve } from "$app/paths";
  import { page } from "$app/state";
  import { createView, setView } from "../lib/stores/view.svelte";

  let { children } = $props();
  const view = setView(createView());

  $effect(() => {
    const route = page.route.id;
    const game = view.game;
    const destination =
      !game && route !== "/"
        ? "/"
        : game && route === "/"
          ? game.complete
            ? "/results"
            : "/game"
          : game && route === "/game" && game.complete
            ? "/results"
            : game && route === "/results" && !view.latestCompletion
              ? "/game"
              : null;
    if (destination) void goto(resolve(destination), { replaceState: true });
  });

  onMount(() => {
    const check = () => view.check();
    const activity = (event: Event) => {
      if (view.check(true)) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    };
    const events = ["pointerdown", "keydown", "input"];
    for (const event of events) window.addEventListener(event, activity, true);
    document.addEventListener("visibilitychange", check);
    const timer = window.setInterval(check, 1000);
    return () => {
      for (const event of events)
        window.removeEventListener(event, activity, true);
      document.removeEventListener("visibilitychange", check);
      window.clearInterval(timer);
    };
  });
</script>

<svelte:head><title>Art Conservator</title></svelte:head>

{#if view.name}
  <header>
    <p>Signed in as {view.name}</p>
    <nav aria-label="Player">
      <button onclick={view.startRound}>Play a Round</button>
      {#if view.latestCompletion}
        <a href={resolve("/results")}>Results</a>
      {/if}
      <a href={resolve("/history")}>Restoration History</a>
      <a href={resolve("/profile")}>Edit Profile</a>
      <button onclick={() => view.update((store) => store.signOut())}
        >Sign out</button
      >
    </nav>
  </header>
{/if}
<main>
  {#if page.route.id === "/" || view.game}
    {@render children()}
  {/if}
</main>
