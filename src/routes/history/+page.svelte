<script lang="ts">
  import { getView } from "../../lib/stores/view.svelte";
  const view = getView();
</script>

<h1>Restoration History</h1>
{#if view.history.length}
  <ul>
    {#each view.history as run (run.runId)}
      <li>
        {run.title} — {run.score}/100 —
        <time datetime={new Date(run.completedAt).toISOString()}
          >{new Date(run.completedAt).toLocaleString()}</time
        >
      </li>
    {/each}
  </ul>
{:else}
  <p>No completed restorations yet.</p>
{/if}
