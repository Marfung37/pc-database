<script lang="ts">
  import type { Component } from 'svelte';

  let {
    message,
    components = {},
    componentProps = {}
  }: {
    message: string;
    components?: Record<string, Component>;
    componentProps?: Record<string, unknown>;
  } = $props();

  // Split the message into parts based on placeholders
  const parts = $derived(message.split(/(\[.*?\])/));
</script>

{#each parts as part, index (index)}
  {#if part.startsWith('[') && part.endsWith(']')}
    {const Component = $derived(components[part.slice(1, -1)])}
    <Component {...componentProps} />
  {:else}
    {part}
  {/if}
{/each}
