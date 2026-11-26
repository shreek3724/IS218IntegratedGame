<script lang="ts">
  let { children } = $props();
</script>

<svelte:head><title>Art Conservator</title></svelte:head>

<main>{@render children()}</main>
