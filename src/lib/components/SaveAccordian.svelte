<script lang="ts">
  import FumenRender from '#lib/components/FumenRender.svelte';
  import { Fraction } from '#lib/saves/fraction.ts';
  import { fumenSplit } from '#lib/utils/fumenUtils.ts';
  import type { Database } from '#lib/supabaseTypes.ts';
  import type { Fumen } from '#lib/types.ts';
  import { m } from '#lib/paraglide/messages.js';
  import { toast } from 'svelte-sonner';

  let {
    save,
    isOpen = false
  }: {
    save: Database['public']['CompositeTypes']['setup_saves_data'];
    isOpen?: boolean;
  } = $props();

  // TODO: handle priority percent
  let header = $derived.by(() => {
    let result = `${save.name ?? save.save}: `;
    if (save.save_percent !== null && save.save_fraction !== null) {
      const fraction = save.save_fraction as Fraction;
      const fractionStr = new Fraction(fraction.numerator, fraction.denominator).toString();
      result += `${save.save_percent?.toFixed(2)}% (${fractionStr})`;
    } else if (save.priority_save_fraction !== null) {
      result += (save.priority_save_fraction as Fraction[])
        .map(
          (f) =>
            `${((f.numerator / f.denominator) * 100).toFixed(2)}% (${new Fraction(f.numerator, f.denominator).toString()})`
        )
        .join(', ');
    }
    return result;
  });

  $effect(() => {
    isOpen = save.minimal_solves ? false : isOpen;
  });

  /**
   * Copies the fumen string to the user's clipboard.
   * Provides visual feedback to the user.
   */
  async function copyContent(): Promise<void> {
    // Check if the Clipboard API is supported by the browser
    if (!navigator.clipboard || !navigator.clipboard.writeText) {
      toast.error(m.copy_not_supported());
      console.warn('Clipboard API not supported.');
      return;
    }

    if (save.minimal_solves === null) {
      throw Error('copyContent was run when minimal solves does not exist');
    }

    try {
      await navigator.clipboard.writeText(save.minimal_solves as Fumen);
      toast.success(m.fumen_copied());
    } catch (err) {
      toast.error(m.fumen_copy_failed());
      console.error('Failed to copy content:', err);
    }
  }
</script>

<div class="mb-2 overflow-hidden rounded-md border border-gray-200 shadow-sm">
  <button
    class="bg-base-300 flex w-full items-center justify-between
         border-none p-4 text-left text-lg font-semibold
         {save.minimal_solves
      ? 'hover:bg-base-300/70 cursor-pointer'
      : ''} focus:ring-opacity-50 focus:ring-base-content focus:ring-2 focus:outline-none"
    onclick={() => (isOpen = !isOpen)}
  >
    {header}
    {#if save.minimal_solves}
      <span
        class={['transform text-2xl transition-transform duration-300', { 'rotate-180': isOpen }]}
      >
        {isOpen ? '−' : '+'}
      </span>
    {/if}
  </button>
  {#if save.minimal_solves !== null}
    <div class="bg-base-300 flex flex-col gap-2 p-4 {isOpen ? 'block' : 'hidden'}">
      <button
        class="text-info hover:text-info/70 text-left text-2xl hover:cursor-pointer"
        onclick={copyContent}
      >
        {m.copy_minimal()}
      </button>
      <div class="grid grid-cols-2 gap-2 text-sm md:grid-cols-4 xl:grid-cols-8">
        {#each fumenSplit(save.minimal_solves as Fumen) as fumen (fumen)}
          <FumenRender {fumen} />
        {/each}
      </div>
    </div>
  {/if}
</div>
