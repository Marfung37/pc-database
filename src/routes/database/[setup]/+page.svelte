<script lang="ts">
  import type { PageProps } from './$types';
  import { enhance, applyAction, type SubmitFunction } from '$app/forms';
  import { m } from '#lib/paraglide/messages.js';
  import type { Queue } from '#lib/types.ts';
  import SetupInfo from '#lib/components/SetupInfo.svelte';
  import SaveAccordian from '#lib/components/SaveAccordian.svelte';

  const { data, form }: PageProps = $props();

  let setup = $derived.by(() => data.setup);
  let subbuild = $derived(data.subbuild);

  let loading = $state(false);

  let queueValue: string = $state('');
  let submittedQueue: Queue = $state('' as Queue);

  function handleInput(event: Event) {
    const input = event.target as HTMLInputElement;
    // Update the bound variable with the sanitized value
    queueValue = input.value.replace(/[^TILJSZOtiljszo]/g, '').toUpperCase();
  }

  const handleSaveSubmit: SubmitFunction = () => {
    loading = true;
    return async ({ result }) => {
      loading = false;
      applyAction(result);
    };
  };

  const handleSubmit: SubmitFunction = ({ formData }) => {
    loading = true;
    submittedQueue = subbuild + formData.get('queue');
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
      ></div>
    </div>
  </div>
</div>

<div class="container mx-auto flex flex-col gap-2 p-2 pb-20 text-left">
  <h1 class="py-2 text-3xl">{m.database_current_setup()}</h1>
  <SetupInfo {setup} submittedQueue={subbuild as Queue} />

  {#if setup.solve_pattern}
    <form
      class="flex w-full items-center gap-2 whitespace-nowrap"
      method="post"
      action="?/savesPercent"
      {@attach enhance(handleSaveSubmit)}
    >
      <label for="wanted-save" class="block text-lg font-medium">
        {m.database_wanted_saves()}
      </label>
      <input
        id="wanted-save"
        name="wantedSaves"
        type="text"
        class="focus:shadow-outline bg-base-300 block max-w-64 grow appearance-none rounded border border-gray-300 text-lg leading-tight shadow hover:border-gray-400 focus:outline-none"
        value={form?.wantedSaves ?? ''}
      />
      <input type="hidden" name="setupid" value={setup.setup_id} />
      <input type="hidden" name="build" value={setup.build} />
      <input type="hidden" name="leftover" value={setup.leftover} />
      <input type="hidden" name="pc" value={setup.pc} />
      <button
        type="submit"
        class="text-base-300 focus:ring-base-content flex cursor-pointer justify-center rounded-md border border-transparent bg-info px-4 py-2 font-medium shadow-sm hover:bg-info/70 focus:ring-2 focus:ring-offset-2 focus:outline-none"
        disabled={loading}
      >
        {loading ? m.loading() : m.btn_submit()}
      </button>
    </form>
    {#if form?.savesErrors}
      <div class="rounded-md p-3 text-sm bg-error text-error-content" role="alert">
        {#each form.savesErrors as error (error.key)}
          {error.value}
        {/each}
      </div>
    {/if}
    {#if form?.savesError}
      <div class="rounded-md p-3 text-sm bg-error text-error-content" role="alert">
        {form?.savesError}
      </div>
    {/if}
    <p>
      {m.database_save_percent()}:
      {#if form?.fractions}
        {loading
          ? m.loading()
          : (form?.fractions
              .map(
                (f: string) =>
                  `${((parseInt(f.split('/')[0]) / parseInt(f.split('/')[1])) * 100).toFixed(2)}% (${f})`
              )
              .join(', ') ?? '')}
      {/if}
    </p>
  {/if}

  {#if !setup.leaf_node}
    <h1 class="py-2 text-3xl">{m.database_next_setup()}</h1>
    <form
      class="flex w-full whitespace-nowrap"
      method="POST"
      action="?/lookup"
      {@attach enhance(handleSubmit)}
    >
      <div class="flex flex-wrap items-center gap-2">
        <label for="queue-text" class="block text-lg font-medium"> {m.database_queue()}: </label>
        <span class="mino text-2xl">
          {subbuild}
        </span>
        <input
          id="queue-text"
          name="queue"
          type="text"
          pattern="[TILJSZO]+"
          oninput={handleInput}
          bind:value={queueValue}
          class="mino focus:shadow-outline bg-base-300 block min-w-40 grow appearance-none rounded border border-gray-300 text-2xl leading-tight shadow hover:border-gray-400 focus:outline-none"
          maxlength={11 - subbuild.length}
          minlength={1}
        />
        <div>
          <button
            type="submit"
            class="text-base-300 flex w-full cursor-pointer justify-center rounded-md border border-transparent bg-indigo-600 px-4 py-2 font-medium shadow-sm hover:bg-indigo-700 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:outline-none"
            disabled={loading}
          >
            {loading ? m.loading() : m.btn_submit()}
          </button>
        </div>
      </div>
    </form>
    {#if form?.lookupErrors}
      <div class="rounded-md p-3 text-sm bg-error text-error-content" role="alert">
        {#each form.lookupErrors as error (error.key)}
          {error.value}
        {/each}
      </div>
    {/if}
    {#if form?.lookupError}
      <div class="rounded-md p-3 text-sm bg-error text-error-content" role="alert">
        {form?.lookupError}
      </div>
    {/if}

    <div class="flex flex-col gap-4">
      {#each form?.setups ?? [] as next_setup (next_setup.setup_id)}
        <SetupInfo setup={next_setup} {submittedQueue} />
      {/each}
    </div>
  {/if}
  {#if setup.solve_pattern !== null}
    <div>
      <h1 class="py-2 text-3xl">{m.database_saves()}</h1>
      {#each setup.saves as save (save.save)}
        <SaveAccordian {save} />
      {/each}
    </div>
  {/if}
</div>
