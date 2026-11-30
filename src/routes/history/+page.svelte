<script lang="ts">
  import PaintingCanvas from "../../lib/components/PaintingCanvas.svelte";
  import { goldenValley } from "../../lib/content/golden-valley";
  import { getView } from "../../lib/stores/view.svelte";
  const view = getView();
  const restored = () => true;
</script>

<h1>Restoration History</h1>
{#if view.history.length}
  <ul class="history-list">
    {#each view.history as run (run.runId)}
      <li class="card">
        <PaintingCanvas painting={goldenValley} cleared={restored} />
        {run.title} — {run.score}/100 —
        <time datetime={new Date(run.completedAt).toISOString()}
          >{new Date(run.completedAt).toLocaleString()}</time
        >
        <p>Layer skips: {run.skips}</p>
      </li>
    {/each}
  </ul>
{:else}
  <p>No completed restorations yet.</p>
{/if}
