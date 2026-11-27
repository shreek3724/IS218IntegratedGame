<script lang="ts">
  import { validMixture, type Mixture } from "../domain/game";
  let {
    mixture,
    change,
  }: {
    mixture: Mixture;
    change: (index: 0 | 1 | 2, value: number | null) => number | null;
  } = $props();
  const names = ["Water", "Oil", "Acid"] as const;
  const indices = [0, 1, 2] as const;
  const total = $derived(
    mixture.reduce<number>((sum, part) => sum + (part ?? 0), 0),
  );

  function edit(index: 0 | 1 | 2, input: HTMLInputElement, slider: boolean) {
    const number = input.valueAsNumber;
    const next = change(index, Number.isFinite(number) ? number : null);
    input.value = String(next ?? (slider ? 0 : ""));
  }
</script>

<fieldset>
  <legend>Solvent mixture</legend>
  {#each indices as index (index)}
    <p>
      <label
        >{names[index]} slider
        <input
          type="range"
          min="0"
          max="100"
          step="1"
          value={mixture[index] ?? 0}
          oninput={(event) => edit(index, event.currentTarget, true)}
        /></label
      >
      <label
        >{names[index]} %
        <input
          type="number"
          min="0"
          max="100"
          step="1"
          value={mixture[index] ?? ""}
          oninput={(event) => edit(index, event.currentTarget, false)}
        /></label
      >
    </p>
  {/each}
  <label>Mixture progress <progress max="100" value={total}></progress></label>
  {total}%
  {#if total < 100}
    <p>Add {100 - total} percentage {total === 99 ? "point" : "points"}.</p>
  {:else}
    <p>Maximum mixture total is 100%.</p>
    <p>
      {validMixture(mixture)
        ? "Mixture ready."
        : "Enter 0 for any blank solvent."}
    </p>
  {/if}
</fieldset>
