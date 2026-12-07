<script lang="ts">
  import PaintingCanvas from "../../lib/components/PaintingCanvas.svelte";
  import { goldenValley } from "../../lib/content/golden-valley";
  import { getView } from "../../lib/stores/view.svelte";
  const view = getView();
  const restored = () => true;
</script>

<h1>Restoration History</h1>
{#if view.history.length}
  <ul class="journal" role="list">
    {#each view.history as run (run.runId)}
      <li class="card journal-entry">
        <div class="preview">
          <PaintingCanvas painting={goldenValley} cleared={restored} />
        </div>
        <div class="details">
          <h2>{run.title}</h2>
          <dl>
            <div>
              <dt>Final score</dt>
              <dd>{run.score}/100</dd>
            </div>
            <div>
              <dt>Layer skips</dt>
              <dd>{run.skips}</dd>
            </div>
          </dl>
          <time datetime={new Date(run.completedAt).toISOString()}
            >{new Date(run.completedAt).toLocaleString()}</time
          >
        </div>
      </li>
    {/each}
  </ul>
{:else}
  <p>No completed restorations yet.</p>
{/if}

<style>
  .journal {
    display: grid;
    gap: 1rem;
    max-inline-size: 40rem;
    padding: 0;
    list-style: none;
  }
  .journal-entry {
    display: grid;
    grid-template-columns: clamp(3.75rem, 21vw, 6rem) minmax(0, 1fr);
    align-items: center;
    gap: clamp(0.65rem, 3vw, 1.25rem);
    border-inline-start: 0.35rem solid #e8d18c;
  }
  .journal-entry + .journal-entry {
    margin-block-start: 0;
  }
  .preview :global(.painting-frame) {
    margin: 0;
    border-width: 0.3rem;
  }
  .details {
    border-inline-start: 1px solid #ded9c8;
    padding-inline-start: clamp(0.55rem, 2vw, 1rem);
    overflow-wrap: anywhere;
  }
  h2 {
    margin: 0 0 0.45rem;
    font-size: 1.25rem;
  }
  dl {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem 1rem;
    margin: 0;
  }
  dt,
  time {
    font-size: 0.875rem;
  }
  dd {
    margin: 0;
    font-size: 1.25rem;
    font-weight: 700;
  }
  time {
    display: block;
    margin-block-start: 0.55rem;
    padding-block-start: 0.45rem;
    border-block-start: 1px solid #ded9c8;
  }
</style>
