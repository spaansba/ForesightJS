import { existsSync, readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { parseArgs } from "node:util"
import { gzipSync } from "node:zlib"

const budgetsKb = {
  "packages/js.foresight": 12,
  "packages/js.foresight-devtools": 22,
  "packages/foresightjs-angular": 2.5,
  "packages/foresightjs-astro": 2,
  "packages/foresightjs-react": 1.5,
  "packages/foresightjs-svelte": 2,
  "packages/foresightjs-vue": 1.75,
}

const { values } = parseArgs({ options: { base: { type: "string" } } })

const gzipSize = (root: string, dir: string) => {
  const dist = join(root, dir, "dist")
  if (!existsSync(dist)) return undefined
  return readdirSync(dist, { recursive: true, withFileTypes: true })
    .filter(entry => entry.isFile() && /\.m?js$/.test(entry.name))
    .reduce(
      (sum, entry) =>
        sum + gzipSync(readFileSync(join(entry.parentPath, entry.name)), { level: 9 }).length,
      0
    )
}

const kb = (bytes: number) => `${(bytes / 1024).toFixed(2)} kB`

const bytesOrKb = (bytes: number) => (bytes < 1024 ? `${bytes} B` : kb(bytes))

const change = (size: number, base: number | undefined) => {
  if (base === undefined) return values.base ? "new" : "-"
  const diff = size - base
  if (diff === 0) return "-"
  const sign = diff > 0 ? "+" : "-"
  return `${sign}${bytesOrKb(Math.abs(diff))} (${sign}${((Math.abs(diff) / base) * 100).toFixed(1)}%)`
}

const rows = Object.entries(budgetsKb).map(([dir, budgetKb]) => {
  const size = gzipSize(".", dir)
  if (size === undefined) throw new Error(`No build output for ${dir}, run build:prod first`)
  const name: string = JSON.parse(readFileSync(join(dir, "package.json"), "utf8")).name
  const base = values.base ? gzipSize(values.base, dir) : undefined
  return { name, size, base, budgetKb, over: size > budgetKb * 1024 }
})

const over = rows.filter(row => row.over)

console.log(
  [
    "<!-- bundle-size -->",
    "### Bundle size",
    "",
    "| Package | Size (gzip) | Change | Budget |",
    "| --- | --- | --- | --- |",
    ...rows.map(
      row =>
        `| ${row.name} | ${kb(row.size)} | ${change(row.size, row.base)} | ${row.budgetKb} kB ${row.over ? "❌" : "✅"} |`
    ),
    "",
    over.length > 0
      ? `**Over budget:** ${over.map(row => row.name).join(", ")}. Shrink the bundle or raise the budget in \`scripts/bundle-size.ts\`.`
      : "All packages within budget.",
  ].join("\n")
)

if (over.length > 0) process.exitCode = 1
