<script lang="ts">
  import type { Cell, Painting } from "../domain/game";
  import { drawPainting } from "../rendering/painting";
  let {
    painting,
    cleared,
    children,
  }: {
    painting: Painting;
    cleared: (layer: number, cell: Cell) => boolean;
    children?: import("svelte").Snippet;
  } = $props();
  let canvas: HTMLCanvasElement;
  $effect(() => drawPainting(canvas, painting, cleared));

  export function download() {
    const link = document.createElement("a");
    link.download = `${painting.id}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  }
</script>

<div class="painting-frame">
  <canvas bind:this={canvas} width="720" height="840" aria-hidden="true"
  ></canvas>
  {@render children?.()}
</div>
