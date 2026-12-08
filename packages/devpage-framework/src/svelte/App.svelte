<script lang="ts">
  import type { Component } from "svelte"
  import { foresight } from "@foresightjs/svelte"
  import { PAGES, type PageId } from "../shared/pages"

  const routeImports: Record<PageId, () => Promise<{ default: Component }>> = {
    home: () => import("./pages/home.svelte"),
    elements: () => import("./pages/elements.svelte"),
    mass: () => import("./pages/mass.svelte"),
    events: () => import("./pages/events.svelte"),
    extras: () => import("./pages/extras.svelte"),
  }

  const pageFromPath = () => PAGES.find(page => page.path === location.pathname) ?? PAGES[0]

  let current = $state(pageFromPath())

  const navigate = (event: MouseEvent, page: (typeof PAGES)[number]) => {
    event.preventDefault()
    history.pushState(null, "", page.path)
    current = page
  }
</script>

<svelte:window onpopstate={() => (current = pageFromPath())} />

<div class="shell">
  <header class="topnav">
    <div class="topnav-inner">
      <span class="topnav-brand">ForesightJS Svelte</span>
      <nav class="topnav-links">
        {#each PAGES as page (page.id)}
          <a
            href={page.path}
            class="topnav-link"
            onclick={event => navigate(event, page)}
            {@attach foresight({ name: `nav-${page.id}`, callback: routeImports[page.id] })}
          >
            {page.label}
          </a>
        {/each}
      </nav>
    </div>
  </header>
  {#await routeImports[current.id]() then { default: Page }}
    <Page />
  {/await}
</div>
