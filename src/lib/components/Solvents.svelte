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
  const palette = [
    [131, 181, 204],
    [157, 183, 124],
    [179, 142, 205],
  ];
  const liquidColor = $derived(
    `rgb(${[0, 1, 2]
      .map((channel) =>
        Math.round(
          indices.reduce<number>(
            (sum, index) =>
              sum + palette[index][channel] * (mixture[index] ?? 0),
            0,
          ) / (total || 1),
        ),
      )
      .join(" ")})`,
  );

  function edit(index: 0 | 1 | 2, input: HTMLInputElement, slider: boolean) {
    const number = input.valueAsNumber;
    const next = change(index, Number.isFinite(number) ? number : null);
    input.value = String(next ?? (slider ? 0 : ""));
  }
</script>

<fieldset class="solvent-picker">
  <legend>Solvent mixture</legend>
  <div class="mix-layout">
    <div class="solvent-inputs">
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
    </div>
    <figure class="mix-preview">
      <svg viewBox="0 0 112 80" aria-hidden="true">
        <defs
          ><clipPath id="mix-bowl"
            ><path d="M9 26h94c-3 31-22 46-47 46S12 57 9 26Z" /></clipPath
          ></defs
        >
        <path
          d="M8 26h96c-3 32-22 47-48 47S11 58 8 26Z"
          fill="#efccdc"
          stroke="#b981a0"
          stroke-width="2"
        />
        <ellipse
          cx="56"
          cy="26"
          rx="47"
          ry="12"
          fill="#f7e9f5"
          stroke="#b981a0"
          stroke-width="2"
        />
        <rect
          data-testid="mixture-liquid"
          x="8"
          y={72 - total * 0.46}
          width="96"
          height={total * 0.46}
          fill={liquidColor}
          clip-path="url(#mix-bowl)"
        />
        <path
          d="M20 36q4 16 17 22"
          fill="none"
          stroke="#fff8"
          stroke-width="3"
          stroke-linecap="round"
        />
      </svg>
      <figcaption>Mixed solvent</figcaption>
    </figure>
  </div>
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
