<script lang="ts">
  import type { PageProps, SubmitFunction } from './$types';
  import type { Queue } from '#lib/types.ts';
  import { enhance, applyAction } from '$app/forms';
  import { m } from '#lib/paraglide/messages.js';
  import SetupInfo from '#lib/components/SetupInfo.svelte';

  const { form }: PageProps = $props();

  let loading = $state(false);

  const pcs = [
    { id: 1, pc: '1st' },
    { id: 2, pc: '2nd' },
    { id: 3, pc: '3rd' },
    { id: 4, pc: '4th' },
    { id: 5, pc: '5th' },
    { id: 6, pc: '6th' },
    { id: 7, pc: '7th' },
    { id: 8, pc: '8th' },
    { id: 9, pc: '9th' }
  ];

  let queueValue: string = $state('');
  let submittedQueue: Queue = $state('' as Queue);

  $effect(() => {
    // Update the bound variable with the sanitized value
    queueValue = queueValue.replace(/[^TILJSZOtiljszo]/g, '').toUpperCase();
    console.log(queueValue);
  });

  const handleSubmit: SubmitFunction = ({ formData }) => {
    loading = true;
    submittedQueue = formData.get('queue') as Queue;
    return async ({ result }) => {
      loading = false;
      applyAction(result);
    };
  };
</script>

<div class="hero min-h-[10vh]">
  <div class="hero-content py-12 text-center">
    <div class="container flex flex-col gap-2">
      <div
        class="from-primary to-accent mb-3 bg-linear-to-r bg-clip-text pb-1 text-xl font-bold text-transparent md:mb-7 md:text-3xl"
      >
        WIP: {m.nav_lookup()}
      </div>
    </div>
  </div>
</div>

<div class="container mx-auto flex flex-col gap-2 p-2 text-left">
  <form
    class="flex w-full whitespace-nowrap"
    method="POST"
    action="?/lookup"
    {@attach enhance(handleSubmit)}
  >
    <div class="flex flex-wrap items-center gap-2">
      <div class="flex items-center justify-center gap-2">
        <label for="pc-select" class="block text-lg font-medium"> {m.database_pc_number()} </label>
        <select
          id="pc-select"
          name="pc"
          class="focus:shadow-outline bg-base-300 block min-w-20 appearance-none rounded border border-base-500 px-4 py-2 pr-8 leading-tight shadow hover:border-gray-400 focus:outline-none"
        >
          {#each pcs as pc (pc.id)}
            <option value={pc.id}>{pc.pc}</option>
          {/each}
        </select>
      </div>
      <div class="flex items-center justify-center gap-2">
        <label for="queue-text" class="block text-lg font-medium"> {m.database_queue()} </label>
        <input
          id="queue-text"
          name="queue"
          type="text"
          pattern="[TILJSZO]+"
          bind:value={queueValue}
          class="mino focus:shadow-outline bg-base-300 block max-w-80 min-w-40 grow appearance-none rounded border border-base-500 text-2xl leading-tight shadow hover:border-gray-400 focus:outline-none"
          maxlength={11}
          minlength={1}
        />
      </div>
      <div>
        <button
          type="submit"
          class="bg-info text-info-content hover:bg-info/70 focus:ring-info-content flex w-full cursor-pointer justify-center rounded-md border border-transparent px-4 py-2 font-medium shadow-sm focus:ring-2 focus:ring-offset-2 focus:outline-none"
          disabled={loading}
        >
          {loading ? m.loading() : m.btn_submit()}
        </button>
      </div>
    </div>
  </form>
  {#if form?.errors}
    <div class="rounded-md p-3 text-sm bg-error text-error-content" role="alert">
      {#each form.errors as error (error.key)}
        {error.value}
      {/each}
    </div>
  {/if}
  {#if form?.error}
    <div class="rounded-md p-3 text-sm bg-error text-error-content" role="alert">
      {form?.error}
    </div>
  {/if}

  <div class="flex flex-col gap-4">
    {#each form?.setups ?? [] as setup (setup.setup_id)}
      <SetupInfo {setup} {submittedQueue} />
    {/each}
  </div>
</div>
