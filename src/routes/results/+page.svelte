<script lang="ts">
  import { getView } from "../../lib/stores/view.svelte";
  import { goldenValley } from "../../lib/content/golden-valley";
  import PaintingCanvas from "../../lib/components/PaintingCanvas.svelte";
  const view = getView();
  const latest = $derived(view.latestCompletion);
  let canvas = $state<ReturnType<typeof PaintingCanvas>>();
</script>

<h1>Results</h1>
{#if latest}
  <div class="split">
    <section class="card">
      <PaintingCanvas
        bind:this={canvas}
        painting={goldenValley}
        cleared={() => true}
      />
      <p>{latest.title} restored.</p>
    </section>
    <section class="card">
      <p>Final score: {latest.score}/100</p>
      {#if Number.isFinite(latest.integrity) && Number.isFinite(latest.clueAccuracy)}
        <p>
          Painting integrity: {latest.integrity}% · Clue accuracy: {latest.clueAccuracy}%
        </p>
      {/if}
      <p>Layer skips: {latest.skips}</p>
      <button onclick={() => canvas?.download()}>Download PNG</button>
      <button onclick={view.startRound}>Play again</button>
    </section>
  </div>
{/if}
