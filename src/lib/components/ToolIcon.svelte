<script lang="ts">
  import type { Tool } from "../domain/game";
  let { tool }: { tool: Tool } = $props();
</script>

<svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true">
  {#if tool === "swab"}
    <path d="M11 8l23 32M36 8L17 40" stroke="#c4ac70" stroke-width="3" />
    <path
      d="m9 5 6 8m17 24 4 6"
      stroke="#c9b8de"
      stroke-width="6"
      stroke-linecap="round"
    />
    <path
      d="m37 5-5 8m-13 24-4 6"
      stroke="#afc6a7"
      stroke-width="6"
      stroke-linecap="round"
    />
  {:else if tool === "brush"}
    <path
      d="M14 41l12-24"
      stroke="#dda8c0"
      stroke-width="7"
      stroke-linecap="round"
    />
    <path d="m22 25 5 3 6-10-8-4z" fill="#87a78a" />
    <path d="M25 14Q31 3 38 5q1 8-5 13z" fill="#e8cd85" />
  {:else}
    <path
      d="M15 41h24m-5-1V25l-10-8"
      fill="none"
      stroke="#91ae91"
      stroke-width="5"
      stroke-linecap="round"
    />
    <path d="M8 21q-1-13 9-15 9-2 15 10z" fill="#dda8c0" />
    <path
      d="m8 22 25-6"
      stroke="#b7a2d0"
      stroke-width="5"
      stroke-linecap="round"
    />
    <path
      d="m10 29-3 5m12-7-1 7"
      stroke="#d6af58"
      stroke-width="3"
      stroke-linecap="round"
    />
  {/if}
</svg>
