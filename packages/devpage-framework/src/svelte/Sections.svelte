<script lang="ts">
  import { demoState, viewSections, type Section } from "../shared/demo"
  import DemoButton from "./DemoButton.svelte"
  import { fromStore } from "./fromStore"

  let { sections }: { sections: Section[] } = $props()

  const demo = fromStore(demoState)
  const views = $derived(viewSections(sections, demo.current))
</script>

{#each views as section (section.title)}
  <section class="section">
    <div class="section-header">
      <h3 class="section-title">{section.title}</h3>
      {#if section.toggle}
        <button type="button" class="btn" onclick={section.toggle.flip}>
          {section.toggle.label}
        </button>
      {/if}
    </div>
    <div class="cards">
      {#each section.cards as card (card.title)}
        <article class={["card", { invisible: !card.visible }]}>
          <h4 class="card-title">{card.title}</h4>
          {#if card.mounted}
            <DemoButton button={card.button} />
          {:else}
            <div class="slot-empty">unmounted</div>
          {/if}
          {#if card.description}
            <p class="card-desc">{card.description}</p>
          {/if}
          {#if card.toggle}
            <button type="button" class="btn" onclick={card.toggle.flip}>
              {card.toggle.label}
            </button>
          {/if}
        </article>
      {/each}
    </div>
  </section>
{/each}
