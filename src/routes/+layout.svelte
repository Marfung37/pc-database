<script lang="ts">
  import '../app.css';
  import '@twinkleplop/theme-github';
  import { resolve } from '$app/paths';
  import { m } from '#lib/paraglide/messages.js';
  import { invalidate } from '$app/navigation';
  import { onMount } from 'svelte';
  import LocaleSwitcher from '#lib/components/LocaleSwitcher.svelte';
  import { Toaster } from 'svelte-sonner';

  let { data, children } = $props();

  let { supabase, session } = $derived(data);

  onMount(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, newSession) => {
      if (newSession?.expires_at !== session?.expires_at) {
        invalidate('supabase:auth');
      }
    });

    return () => data.subscription.unsubscribe();
  });
</script>

<svelte:head>
  <title>{m.website_name()}</title>
  <meta name="description" content={m.website_description()} />
</svelte:head>

<Toaster position="top-right" closeButton />

<div class="flex h-screen flex-col">
  <div class="navbar bg-base-100 container mx-auto">
    <div class="flex flex-1 items-center">
      <a class="btn btn-ghost hover:bg-base-content/10 text-xl normal-case" href={resolve('/')}>
        {m.website_name()}
      </a>
    </div>
    <div class="flex-none">
      <ul class="menu menu-horizontal hidden px-1 text-lg font-bold sm:flex sm:items-center">
        <li class="md:mx-2">
          <a href={resolve('database')}>{m.nav_database()}</a>
        </li>

        <li class="md:mx-2"><a href={resolve('lookup')}>{m.nav_lookup()}</a></li>
        <li class="md:mx-2"><a href={resolve('about')}>{m.nav_about()}</a></li>

        {#if !session}
          <li class="md:mx-2"><a href={resolve('login')}>{m.nav_login()}</a></li>
        {:else}
          <li class="md:mx-2"><a href={resolve('account')}>{m.nav_profile()}</a></li>
        {/if}
        <li class="md:mx-2"><LocaleSwitcher /></li>
      </ul>
      <div class="menu menu-horizontal flex items-center px-1 text-lg font-bold sm:hidden">
        <div class="dropdown dropdown-end mx-2">
          <!-- svelte-ignore a11y_label_has_associated_control -->
          <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
          <label tabindex="0" class="btn btn-ghost btn-circle">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              class="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M4 6h16M4 12h16M4 18h7"
              ></path>
            </svg>
          </label>
          <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
          <ul
            tabindex="0"
            class="menu menu-lg dropdown-content bg-base-100 rounded-box z-1 mt-3 w-52 p-2 font-bold shadow-sm"
          >
            <li>
              <a href={resolve('database')}>{m.nav_database()}</a>
            </li>

            <li><a href={resolve('lookup')}>{m.nav_lookup()}</a></li>
            <li><a href={resolve('about')}>{m.nav_about()}</a></li>

            {#if !session}
              <li><a href={resolve('login')}>{m.nav_login()}</a></li>
            {:else}
              <li><a href={resolve('account')}>{m.nav_profile()}</a></li>
            {/if}
            <li><LocaleSwitcher /></li>
          </ul>
        </div>
      </div>
    </div>
  </div>

  <div class="flex-1">
    {@render children?.()}
  </div>
</div>
