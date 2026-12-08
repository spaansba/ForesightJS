<script lang="ts">
  import { foresight } from "@foresightjs/svelte"
  import { reactivateAfter } from "../controls"

  let enabled = $state(true)
</script>

<div class="max-w-6xl mx-auto px-6 py-8">
  <h1 class="text-xl font-semibold mb-1">foresight attachment</h1>
  <p class="mb-8 text-sm text-gray-600">
    <code>{"{@attach foresight(options)}"}</code> for quick registration without useForesight. Pass a
    getter to update reactive options in place.
  </p>

  <section class="border-t border-gray-300 py-8 flex flex-wrap gap-x-6 gap-y-8">
    <article class="flex flex-col items-start gap-3 w-56">
      <h4 class="text-sm font-medium">Plain options</h4>
      <button
        type="button"
        class="flex items-center justify-center size-40 bg-blue-500 hover:bg-blue-600 text-white text-sm font-medium"
        {@attach foresight({
          name: "attachment-simple",
          callback: () => console.log("Simple button hovered"),
        })}
      >
        Hover to predict
      </button>
      <p class="text-xs text-gray-600">Pass a static options object.</p>
    </article>

    <article class="flex flex-col items-start gap-3 w-56">
      <h4 class="text-sm font-medium">Getter options</h4>
      <button
        type="button"
        class="flex items-center justify-center size-40 bg-green-500 hover:bg-green-600 text-white text-sm font-medium"
        {@attach foresight(() => ({
          name: "attachment-with-options",
          callback: () => console.log("Options button hovered"),
          hitSlop: { top: 20, bottom: 40, left: 20, right: 20 },
          reactivateAfter: reactivateAfter.current,
        }))}
      >
        Large hit area
      </button>
      <p class="text-xs text-gray-600">
        hitSlop, name and reactivateAfter ({reactivateAfter.current}ms, top bar) via a getter.
      </p>
    </article>

    <article class="flex flex-col items-start gap-3 w-56">
      <h4 class="text-sm font-medium">Enabled toggle</h4>
      <p class="text-xs text-gray-600">Toggle <code>enabled</code> without re-registering.</p>
      <button
        type="button"
        class={[
          "flex items-center justify-center size-40 text-sm font-medium",
          enabled ? "bg-teal-400 hover:bg-teal-500 text-white" : "bg-gray-300 text-gray-500",
        ]}
        {@attach foresight(() => ({
          name: "attachment-enabled-toggle",
          callback: () => console.log("Enabled-toggle attachment prefetch"),
          enabled,
        }))}
      >
        {enabled ? "Hover to predict" : "Disabled"}
      </button>
      <button
        type="button"
        class="px-2 py-1 text-xs border border-gray-400 text-gray-800 hover:bg-gray-100"
        onclick={() => (enabled = !enabled)}
      >
        enabled: {enabled ? "on" : "off"}
      </button>
    </article>
  </section>
</div>
