<script lang="ts">
  import { goto } from "$app/navigation";
  import { resolve } from "$app/paths";
  import { getView } from "../../lib/stores/view.svelte";
  import PaintingCanvas from "../../lib/components/PaintingCanvas.svelte";
  const view = getView();
  let canvas: ReturnType<typeof PaintingCanvas>;
</script>

<h1>Results</h1>
{#if view.game?.complete}
  <div class="split">
    <section class="card">
      <PaintingCanvas
        bind:this={canvas}
        painting={view.game.painting}
        cleared={() => true}
      />
      <p>{view.game.painting.title} restored.</p>
    </section>
    <section class="card">
      <p>Final score: {view.game.score}/100</p>
      <p>
        Painting integrity: {view.game.integrity}% · Clue accuracy: {Math.round(
          (view.game.correctMoves / view.game.attempts) * 100,
        )}%
      </p>
      <button onclick={() => canvas.download()}>Download PNG</button>
      <button
        onclick={() => {
          view.update((store) => store.restart());
          void goto(resolve("/game"));
        }}>Play again</button
      >
    </section>
  </div>
{/if}
