<script lang="ts">
  import Solvents from "../../lib/components/Solvents.svelte";
  import ToolIcon from "../../lib/components/ToolIcon.svelte";
  import PaintingCanvas from "../../lib/components/PaintingCanvas.svelte";
  import Tutorial from "../../lib/components/Tutorial.svelte";
  import {
    skipLayerPenalty,
    tools,
    validMixture,
    type Cell,
  } from "../../lib/domain/game";
  import { getView } from "../../lib/stores/view.svelte";
  const view = getView();
  let tutorial = $state(true);
  let feedback = $state<{ runId: string; message: string }>();
  const toolLabels = { swab: "Swab", brush: "Brush", heat_lamp: "Heat lamp" };
  const board = $derived.by(() => {
    const game = view.game;
    if (!game?.layer) return null;
    const {
      painting,
      layer,
      layerIndex,
      integrity,
      correctMoves,
      mixture,
      tool,
      cell,
    } = game;
    const rows = Array.from({ length: painting.size }, (_, row) =>
      Array.from({ length: painting.size }, (_, column) => {
        const id: Cell = `${column},${row}`;
        return { id, cleared: game.isCleared(layerIndex, id) };
      }),
    );
    return {
      painting,
      layer,
      layerIndex,
      integrity,
      correctMoves,
      mixture,
      tool,
      cell,
      rows,
      cleared: (index: number, id: Cell) => game.isCleared(index, id),
    };
  });

  function apply(cell?: Cell) {
    const result = view.update((store) => {
      const game = store.game;
      if (cell && game) game.cell = cell;
      return store.apply();
    });
    const messages = {
      "wrong-cell": "Wrong cell for this layer.",
      repeated: "This cell is already cleared.",
      "wrong-tool": "Wrong tool for this layer.",
      "wrong-mixture": "Wrong mixture for this layer.",
      cleared: "Cell cleared.",
      "layer-complete": `Layer cleared. Next: ${view.game?.layer?.title}.`,
      complete: "Restoration complete.",
      unavailable: "",
    };
    showFeedback(messages[result]);
  }

  function showFeedback(message: string) {
    const game = view.game;
    if (game) feedback = { runId: game.runId, message };
  }

  function skipLayer() {
    const result = view.update((store) => store.skipLayer());
    if (result === "layer-complete") {
      showFeedback(`Layer skipped. Next: ${view.game?.layer?.title}.`);
    }
  }
</script>

{#if board}
  {@const solventReady = !!board.tool && validMixture(board.mixture)}
  {@const integrityColor =
    board.integrity <= 50
      ? `color-mix(in srgb, #c12d32, #e4b900 ${board.integrity * 2}%)`
      : `color-mix(in srgb, #e4b900, #24834b ${(board.integrity - 50) * 2}%)`}
  <div class="split restoration">
    <section class="card">
      <h1>{board.painting.title}</h1>
      <div class="painting-integrity">
        <label for="painting-integrity">Painting integrity</label>
        <span class="integrity-value">{board.integrity}%</span>
        <div
          class="integrity-track"
          style:--integrity-level={`${board.integrity}%`}
          style:--integrity-color={integrityColor}
        >
          <progress id="painting-integrity" max="100" value={board.integrity}
          ></progress>
          <span class="integrity-fill" aria-hidden="true"></span>
        </div>
      </div>
      <div role="group" aria-label="Restoration board">
        <PaintingCanvas painting={board.painting} cleared={board.cleared}>
          <div
            class="cell-grid"
            style:grid-template-columns={`repeat(${board.painting.size}, 1fr)`}
          >
            {#each board.rows as row, index (index)}
              {#each row as cell (cell.id)}
                <button
                  aria-label="Cell {cell.id}{cell.cleared ? ', cleared' : ''}"
                  aria-pressed={board.cell === cell.id}
                  ondblclick={() => {
                    if (solventReady) apply(cell.id);
                  }}
                  onclick={() =>
                    view.update((store) => {
                      if (store.game) store.game.cell = cell.id;
                    })}>{cell.cleared ? "✓" : cell.id}</button
                >
              {/each}
            {/each}
          </div>
        </PaintingCanvas>
      </div>
    </section>
    <div class="restoration-controls">
      <section class="card" aria-label="Restoration progress">
        <div class="progress-actions">
          <p>
            Restoration progress: {board.correctMoves} / {board.painting.layers.reduce(
              (total, layer) => total + layer.cells.length,
              0,
            )} treatments
          </p>
          <div class="skip-layer">
            <button aria-describedby="skip-cost" onclick={skipLayer}
              >Skip Layer</button
            >
            <small id="skip-cost">-{skipLayerPenalty}% Painting Integrity</small
            >
          </div>
        </div>
        <ol class="layer-steps" aria-label="Restoration layers">
          {#each board.painting.layers as layer, index (layer.title)}
            <li
              aria-current={index === board.layerIndex ? "step" : undefined}
              class:done={index < board.layerIndex}
              aria-label={`${layer.title}: ${index < board.layerIndex ? "completed" : index === board.layerIndex ? "in progress" : "upcoming"}`}
            >
              {index + 1}
            </li>
          {/each}
        </ol>
      </section>
      <section class="card restoration-note">
        <h2>{board.layer.title}</h2>
        <h3 class="note-emphasis">Current note</h3>
        <ul>
          {#each board.layer.clues as clue (clue)}<li>{clue}</li>{/each}
        </ul>
        <p class="note-emphasis">
          Layer objective: {board.rows.flat().filter((cell) => cell.cleared)
            .length} / {board.layer.cells.length} target cells cleared.
        </p>
        <p>Select a cell and a tool before applying solvent.</p>
      </section>
      <button
        class="apply-solvent"
        disabled={!board.cell || !solventReady}
        onclick={() => apply()}>Apply Solvent OR Double Click the Box</button
      >
      <section class="card">
        <fieldset class="tool-picker">
          <legend>Tools</legend>
          <div class="tool-options">
            {#each tools as tool (tool)}
              <button
                aria-pressed={board.tool === tool}
                onclick={() =>
                  view.update((store) => {
                    if (store.game) store.game.tool = tool;
                  })}><ToolIcon {tool} />{toolLabels[tool]}</button
              >
            {/each}
          </div>
        </fieldset>
        <p>
          Selected cell: {board.cell ?? "None"} · Tool: {board.tool
            ? toolLabels[board.tool]
            : "None"}
        </p>
      </section>
      <section class="card">
        <Solvents
          mixture={board.mixture}
          change={(index, value) =>
            view.update((store) => {
              const game = store.game;
              game?.setSolvent(index, value);
              return game?.mixture[index] ?? null;
            })}
        />
      </section>
      <div class="restoration-footer">
        <button
          onclick={() => {
            view.update((store) => store.restart());
            showFeedback("Painting restarted.");
          }}>Restart Painting</button
        >
        <p role="status">
          {feedback && feedback.runId === view.game?.runId
            ? feedback.message
            : ""}
        </p>
      </div>
    </div>
  </div>
  {#if tutorial}<Tutorial
      onclose={() => {
        tutorial = false;
      }}
    />{/if}
{/if}

<style>
  .progress-actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: start;
    gap: 0.5rem 1rem;
    margin-bottom: 0.75rem;
  }

  .progress-actions p {
    flex: 1 1 9rem;
    margin: 0;
  }

  .skip-layer {
    display: grid;
    justify-items: center;
    gap: 0.25rem;
  }

  .painting-integrity {
    display: grid;
    grid-template-columns: 1fr auto;
    align-items: baseline;
    gap: 0.35rem 0.5rem;
    inline-size: min(12rem, 100%);
  }

  .integrity-value {
    font-size: 1.25em;
    font-weight: 700;
  }

  .integrity-track {
    grid-column: 1 / -1;
    position: relative;
    block-size: 1.25rem;
    overflow: hidden;
    border: 1px solid var(--integrity-color);
    border-radius: 0.5rem;
    background: #eeeae0;
    transition: border-color 250ms ease;
  }

  .integrity-track progress {
    position: absolute;
    inset: 0;
    inline-size: 100%;
    block-size: 100%;
    opacity: 0;
  }

  .integrity-fill {
    display: block;
    inline-size: var(--integrity-level);
    block-size: 100%;
    background-color: var(--integrity-color);
    transition:
      inline-size 250ms ease,
      background-color 250ms ease;
  }

  .note-emphasis {
    font-size: 1.17em;
    font-weight: 700;
    line-height: 1.2;
  }

  @media (prefers-reduced-motion: reduce) {
    .integrity-track,
    .integrity-fill {
      transition: none;
    }
  }
</style>
