<script lang="ts">
  import { foresight } from "@foresightjs/svelte"
  import { pageIds, pages, type PageId } from "./pages"
  import { resetKey } from "./controls"

  let current = $state<PageId>("attachment")
</script>

<div class="min-h-screen bg-stone-50 text-gray-900">
  <header class="bg-white border-b border-gray-300 sticky top-0 z-10">
    <div class="max-w-6xl mx-auto px-6 py-3 flex items-center justify-between">
      <h1 class="text-base font-semibold">ForesightJS Svelte</h1>
      <nav class="flex items-center gap-4 text-sm">
        {#each pageIds as id (id)}
          <button
            type="button"
            class={current === id
              ? "text-gray-900 font-medium"
              : "text-gray-700 hover:text-gray-900"}
            onclick={() => (current = id)}
            {@attach foresight({ name: `nav-${id}`, callback: pages[id].load })}
          >
            {pages[id].label}
          </button>
        {/each}
      </nav>
    </div>
  </header>

  <main>
    {#key resetKey.current}
      {#await pages[current].load() then { default: Page }}
        <Page />
      {/await}
    {/key}
  </main>
</div>
