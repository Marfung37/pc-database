<!-- src/routes/account/+page.svelte -->
<script lang="ts">
  import { enhance, applyAction } from '$app/forms';
  import type { SubmitFunction } from '@sveltejs/kit';
  import { m } from '$lib/paraglide/messages.js';

  export let data;
  export let form;

  let { session, profile } = data;
  $: ({ session, profile } = data);

  let profileForm: HTMLFormElement;
  let loading = false;
  let username: string = profile?.username ?? '';

  const handleSubmit: SubmitFunction = () => {
    loading = true;
    return async ({ result }) => {
      loading = false;
      applyAction(result);
    };
  };

  const handleSignOut: SubmitFunction = () => {
    loading = true;
    return async ({ update }) => {
      loading = false;
      update();
    };
  };
</script>

<div class="hero min-h-[60vh]">
  <div class="hero-content py-12 text-center">
    <div class="max-w-xl">
      <div class="flex flex-col items-center justify-center gap-4 sm:px-6 lg:px-8">
        <div
          class="w-full max-w-md min-w-xs space-y-8 rounded-lg bg-base-300 p-8 shadow-lg sm:min-w-md"
        >
          <form
            class="space-y-6"
            method="POST"
            action="?/update"
            use:enhance={handleSubmit}
            bind:this={profileForm}
          >
            <div class="text-center">
              <h2 class="mt-6 text-3xl font-extrabold">{m.nav_profile()}</h2>
            </div>

            <div class="space-y-4">
              <div>
                <label for="email" class="block text-sm font-medium">
                  {m.email_address()}
                </label>
                <div class="mt-1">
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autocomplete="email"
                    required
                    class="block w-full appearance-none rounded-md border border-base-500 bg-base-300 px-3 py-2 placeholder-gray-400 shadow-sm focus:shadow-outline focus:outline-none sm:text-sm"
                    value={session.user.email ?? ''}
                    disabled
                  />
                </div>
              </div>
              <div>
                <label for="username" class="block text-sm font-medium">
                  {m.username()}
                </label>
                <div class="mt-1">
                  <input
                    id="username"
                    name="username"
                    type="text"
                    required
                    class="block w-full appearance-none rounded-md border border-base-500 bg-base-300 px-3 py-2 placeholder-gray-400 shadow-sm focus:shadow-outline focus:outline-none sm:text-sm"
                    value={form?.username ?? username}
                  />
                </div>
              </div>
            </div>

            {#if form?.message}
              <div
                class="rounded-md p-3 text-sm {form?.success
                  ? 'bg-success text-success-content'
                  : 'bg-error text-error-content'}"
                role="alert"
              >
                {form?.message}
              </div>
            {/if}

            <div>
              <button
                type="submit"
                class="bg-info text-info-content hover:bg-info/70 focus:ring-info-content flex w-full cursor-pointer justify-center rounded-md border border-transparent px-4 py-2 font-medium shadow-sm focus:ring-2 focus:ring-offset-2 focus:outline-none"
                disabled={loading}
              >
                {loading ? m.loading() : m.btn_save()}
              </button>
            </div>
          </form>

          <form method="post" action="?/signout" use:enhance={handleSignOut}>
            <div>
              <button
                type="submit"
                class="bg-info text-info-content hover:bg-info/70 focus:ring-info-content flex w-full cursor-pointer justify-center rounded-md border border-transparent px-4 py-2 font-medium shadow-sm focus:ring-2 focus:ring-offset-2 focus:outline-none"
                disabled={loading}
              >
                {m.nav_logout()}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</div>
