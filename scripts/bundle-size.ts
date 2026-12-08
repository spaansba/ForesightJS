import { existsSync, readFileSync } from "node:fs"
import { join, resolve } from "node:path"
import { parseArgs } from "node:util"
import { gzipSync } from "node:zlib"
import { rolldown } from "vite/rolldown"

const packages = [
  { dir: "packages/js.foresight", entries: ["dist/index.mjs"], budgetKb: 13.5 },
  { dir: "packages/js.foresight-devtools", entries: ["dist/index.mjs"], budgetKb: 38 },
  {
    dir: "packages/foresightjs-angular",
    entries: ["dist/fesm2022/foresightjs-angular.mjs"],
    budgetKb: 2,
  },
  {
    dir: "packages/foresightjs-astro",
    entries: ["dist/index.mjs", "dist/client.mjs"],
    budgetKb: 1.75,
  },
  { dir: "packages/foresightjs-react", entries: ["dist/index.mjs"], budgetKb: 1.4 },
  { dir: "packages/foresightjs-svelte", entries: ["dist/index.js"], budgetKb: 0.6 },
  { dir: "packages/foresightjs-vue", entries: ["dist/index.mjs"], budgetKb: 1.6 },
]

type PackageJson = { name: string; peerDependencies?: { [name: string]: string } }

const { values } = parseArgs({ options: { base: { type: "string" } } })

const measure = async (root: string, dir: string, entries: string[]) => {
  const input = entries.map(entry => resolve(root, dir, entry))
  if (!input.every(existsSync)) return undefined
  const { peerDependencies = {} }: PackageJson = JSON.parse(
    readFileSync(join(root, dir, "package.json"), "utf8")
  )
  const peers = Object.keys(peerDependencies)
  const bundle = await rolldown({
    input,
    logLevel: "silent",
    external: id => peers.some(peer => id === peer || id.startsWith(`${peer}/`)),
  })
  const { output } = await bundle.generate({ format: "esm", minify: true })
  await bundle.close()
  return output
    .filter(chunk => chunk.type === "chunk")
    .reduce(
      (size, chunk) => ({
        min: size.min + Buffer.byteLength(chunk.code),
        gzip: size.gzip + gzipSync(chunk.code, { level: 9 }).length,
      }),
      { min: 0, gzip: 0 }
    )
}

const kb = (bytes: number) => `${(bytes / 1000).toFixed(2)} kB`

const bytesOrKb = (bytes: number) => (bytes < 1000 ? `${bytes} B` : kb(bytes))

const change = (size: number, base: number | undefined) => {
  if (base === undefined) return values.base ? "new" : "-"
  const diff = size - base
  if (diff === 0) return "-"
  const sign = diff > 0 ? "+" : "-"
  return `${sign}${bytesOrKb(Math.abs(diff))} (${sign}${((Math.abs(diff) / base) * 100).toFixed(1)}%)`
}

const rows = await Promise.all(
  packages.map(async ({ dir, entries, budgetKb }) => {
    const size = await measure(".", dir, entries)
    if (!size) throw new Error(`No build output for ${dir}, run build:prod first`)
    const { name }: PackageJson = JSON.parse(readFileSync(join(dir, "package.json"), "utf8"))
    const base = values.base ? await measure(values.base, dir, entries) : undefined
    return { name, size, base, budgetKb, over: size.gzip > budgetKb * 1000 }
  })
)

const over = rows.filter(row => row.over)

console.log(
  [
    "<!-- bundle-size -->",
    "### Bundle size",
    "",
    "Minified with dependencies bundled and peer dependencies external.",
    "",
    "| Package | Minified | Gzip | Change (gzip) | Budget (gzip) |",
    "| --- | --- | --- | --- | --- |",
    ...rows.map(
      row =>
        `| ${row.name} | ${kb(row.size.min)} | ${kb(row.size.gzip)} | ${change(row.size.gzip, row.base?.gzip)} | ${row.budgetKb} kB ${row.over ? "❌" : "✅"} |`
    ),
    "",
    over.length > 0
      ? `**Over budget:** ${over.map(row => row.name).join(", ")}. Shrink the bundle or raise the budget in \`scripts/bundle-size.ts\`.`
      : "All packages within budget.",
  ].join("\n")
)

if (over.length > 0) process.exitCode = 1
