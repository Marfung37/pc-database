<script>
  // shortcut for home page
  import { m } from '$lib/paraglide/messages.js';

  let { icon, name, description, href } = $props();
  const Icon = $derived(icon);
</script>

<article class="m-4 flex w-80 flex-col rounded-md border border-black p-4">
  <div class="flex flex-1 flex-col items-center gap-4 pb-4">
    <Icon size="32" />
    <h2 class="text-2xl font-bold">{name}</h2>
    <p class="text-center text-lg">{description}</p>
  </div>

  <div class="flex justify-center">
    <a class="btn bg-base-300 border border-base-content text-lg" {href}>{m.shortcut_go()}</a>
  </div>
</article>
