<script lang="ts">
  import { goto } from "$app/navigation";
  import { resolve } from "$app/paths";
  import { getView } from "../../lib/stores/view.svelte";
  const view = getView();
</script>

<h1>Results</h1>
{#if view.game?.complete}
  <p>{view.game.painting.title} restored.</p>
  <p>Final score: {view.game.score}/100</p>
  <button
    onclick={() => {
      view.update((store) => store.restart());
      void goto(resolve("/game"));
    }}>Play again</button
  >
{/if}
