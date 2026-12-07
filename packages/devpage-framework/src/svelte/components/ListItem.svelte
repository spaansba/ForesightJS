<script lang="ts" module>
  export type Item = { name: string; label: string; color: string; callback: () => Promise<void> }
</script>

<script lang="ts">
  import { useForesight } from "@foresightjs/svelte"
  import { reactivateAfter } from "../controls"
  import TargetCard from "./TargetCard.svelte"

  let { item }: { item: Item } = $props()

  const target = useForesight(() => ({
    name: item.name,
    callback: item.callback,
    reactivateAfter: reactivateAfter.current,
  }))
</script>

<TargetCard title={item.label} {target} color={item.color} />
