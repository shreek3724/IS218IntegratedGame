<script lang="ts">
  import Solvents from "../../lib/components/Solvents.svelte";
  import ToolIcon from "../../lib/components/ToolIcon.svelte";
  import PaintingCanvas from "../../lib/components/PaintingCanvas.svelte";
  import Tutorial from "../../lib/components/Tutorial.svelte";
  import { tools, validMixture, type Cell } from "../../lib/domain/game";
  import { getView } from "../../lib/stores/view.svelte";
  const view = getView();
  let tutorial = $state(true);
  let feedback = $state("");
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

  function apply() {
    const result = view.update((store) => store.apply());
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
    feedback = messages[result];
  }
</script>

{#if board}
  {@const canApply =
    !!board.cell && !!board.tool && validMixture(board.mixture)}
  {#snippet applyButton(placement: string)}
    <button
      class="apply-solvent {placement}"
      disabled={!canApply}
      onclick={apply}>Apply Solvent</button
    >
  {/snippet}
  <div class="split restoration">
    <section class="card">
      <h1>{board.painting.title}</h1>
      <label
        >Painting integrity <progress max="100" value={board.integrity}
        ></progress></label
      >
      {board.integrity}%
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
      {@render applyButton("apply-mobile")}
    </section>
    <div class="restoration-controls">
      <section
        class="card restoration-progress"
        aria-label="Restoration progress"
      >
        <p>
          Restoration progress: {board.correctMoves} / {board.painting.layers.reduce(
            (total, layer) => total + layer.cells.length,
            0,
          )} treatments
        </p>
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
        <h3>Current note</h3>
        <ul>
          {#each board.layer.clues as clue (clue)}<li>{clue}</li>{/each}
        </ul>
        <p>
          Layer objective: {board.rows.flat().filter((cell) => cell.cleared)
            .length} / {board.layer.cells.length} target cells cleared.
        </p>
        <p>Select a cell and a tool before applying solvent.</p>
      </section>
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
      {@render applyButton("apply-desktop")}
      <div class="restoration-footer">
        <button
          onclick={() => {
            view.update((store) => store.restart());
            feedback = "Painting restarted.";
          }}>Restart Painting</button
        >
        <p role="status">{feedback}</p>
      </div>
    </div>
  </div>
  {#if tutorial}<Tutorial
      onclose={() => {
        tutorial = false;
      }}
    />{/if}
{/if}
