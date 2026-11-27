<script lang="ts">
  import { onMount } from "svelte";
  let dialog: HTMLDialogElement;
  let { onclose }: { onclose: () => void } = $props();
  onMount(() => dialog.showModal());
</script>

<dialog
  bind:this={dialog}
  aria-labelledby="instructions-title"
  oncancel={(event) => event.preventDefault()}
>
  <h2 id="instructions-title">How to Play!</h2>
  <button
    aria-label="Close instructions"
    onclick={() => {
      dialog.close();
      onclose();
    }}>X</button
  >
  <ol>
    <li>Read the Note</li>
    <li>Mix the Solvent from the Note</li>
    <li>
      Click on a Square, and then Click Apply Solvent. If the solvent is
      correct, it will be cleaned, if incorrect, no visual change will occur.
    </li>
    <li>
      For every wrong move, the painting integrity degrades, as seen in the
      progress bar.
    </li>
    <li>
      After all cleaning is done per applicable cell per layer, the painting
      restoration is complete!
    </li>
  </ol>
</dialog>
