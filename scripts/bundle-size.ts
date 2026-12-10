import { existsSync, readFileSync, writeFileSync } from "node:fs"
import { join, resolve } from "node:path"
import { parseArgs } from "node:util"
import { gzipSync } from "node:zlib"
import { rolldown } from "vite/rolldown"

const core = { dir: "packages/js.foresight", entries: ["dist/index.mjs"], budgetKb: 13.5 }

const packages = [
  core,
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
  { dir: "packages/foresightjs-lit", entries: ["dist/index.mjs"], budgetKb: 0.8 },
  { dir: "packages/foresightjs-react", entries: ["dist/index.mjs"], budgetKb: 1.4 },
  { dir: "packages/foresightjs-solid", entries: ["dist/index.mjs"], budgetKb: 0.6 },
  { dir: "packages/foresightjs-svelte", entries: ["dist/index.js"], budgetKb: 0.6 },
  { dir: "packages/foresightjs-vue", entries: ["dist/index.mjs"], budgetKb: 1.6 },
]

type PackageJson = { name: string; peerDependencies?: { [name: string]: string } }
type Size = { min: number; gzip: number }
type MeasuredPackage = Size & { name: string }
type SizeMap = { [dir: string]: MeasuredPackage }

const repo = resolve(import.meta.dirname, "..")

const { values } = parseArgs({
  options: {
    base: { type: "string" },
    "base-json": { type: "string" },
    "head-json": { type: "string" },
    "out-json": { type: "string" },
    docs: { type: "string" },
  },
})

const bundleChunks = async (root: string, dir: string, entries: string[]) => {
  const pkgPath = join(root, dir, "package.json")
  const input = entries.map(entry => resolve(root, dir, entry))
  if (!existsSync(pkgPath) || !input.every(existsSync)) return undefined
  const { peerDependencies = {} }: PackageJson = JSON.parse(readFileSync(pkgPath, "utf8"))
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
    .map(chunk => ({
      fileName: chunk.fileName,
      min: Buffer.byteLength(chunk.code),
      gzip: gzipSync(chunk.code, { level: 9 }).length,
    }))
}

const measure = async (root: string, dir: string, entries: string[]) =>
  (await bundleChunks(root, dir, entries))?.reduce(
    (size, chunk) => ({ min: size.min + chunk.min, gzip: size.gzip + chunk.gzip }),
    { min: 0, gzip: 0 }
  )

const kb = (bytes: number) => `${(bytes / 1000).toFixed(2)} kB`

const bytesOrKb = (bytes: number) => (bytes < 1000 ? `${bytes} B` : kb(bytes))

const change = (size: number, base: number | undefined, hasBase: boolean) => {
  if (base === undefined) return hasBase ? "new" : "-"
  const diff = size - base
  if (diff === 0) return "-"
  const sign = diff > 0 ? "+" : "-"
  return `${sign}${bytesOrKb(Math.abs(diff))} (${sign}${((Math.abs(diff) / base) * 100).toFixed(1)}%)`
}

const readSizeMap = (path: string): SizeMap => JSON.parse(readFileSync(path, "utf8"))

const measureAll = async (root: string): Promise<SizeMap> => {
  const entries = await Promise.all(
    packages.map(async ({ dir, entries: pkgEntries }) => {
      const size = await measure(root, dir, pkgEntries)
      if (!size) return undefined
      const { name }: PackageJson = JSON.parse(
        readFileSync(join(root, dir, "package.json"), "utf8")
      )
      return [dir, { name, ...size }] as const
    })
  )
  return Object.fromEntries(entries.filter(entry => entry !== undefined))
}

const writeSizesJson = async (path: string) => {
  const sizes = await measureAll(repo)
  writeFileSync(path, `${JSON.stringify(sizes, null, 2)}\n`)
}

const writeDocsSizes = async (path: string) => {
  const chunks = await bundleChunks(repo, core.dir, core.entries)
  if (!chunks) throw new Error(`No build output for ${core.dir}, run build first`)
  const tabChunk = chunks.find(({ fileName }) => fileName.startsWith("TabPredictor-"))
  if (!tabChunk) throw new Error(`No TabPredictor chunk in the ${core.dir} bundle`)
  const tab = tabChunk.min
  const min = chunks.reduce((sum, chunk) => sum + chunk.min, 0)
  const gzip = chunks.reduce((sum, chunk) => sum + chunk.gzip, 0)
  const roundKb = (bytes: number) => Number((bytes / 1000).toFixed(1))
  const sizes = {
    min: roundKb(min),
    gzip: roundKb(gzip),
    core: roundKb(min - tab),
    tab: roundKb(tab),
  }
  writeFileSync(path, `${JSON.stringify(sizes, null, 2)}\n`)
}

const report = async () => {
  const hasBase = Boolean(values.base || values["base-json"])
  const headMap = values["head-json"] ? readSizeMap(values["head-json"]) : undefined
  const baseMap = values["base-json"] ? readSizeMap(values["base-json"]) : undefined

  const rows = await Promise.all(
    packages.map(async ({ dir, entries, budgetKb }) => {
      let name: string
      let size: Size
      if (headMap) {
        const entry = headMap[dir]
        if (!entry) throw new Error(`No size entry for ${dir} in ${values["head-json"]}`)
        name = entry.name
        size = entry
      } else {
        const measured = await measure(repo, dir, entries)
        if (!measured) throw new Error(`No build output for ${dir}, run build:prod first`)
        ;({ name } = JSON.parse(
          readFileSync(join(repo, dir, "package.json"), "utf8")
        ) as PackageJson)
        size = measured
      }
      const base = baseMap
        ? baseMap[dir]
        : values.base
          ? await measure(values.base, dir, entries)
          : undefined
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
          `| ${row.name} | ${kb(row.size.min)} | ${kb(row.size.gzip)} | ${change(row.size.gzip, row.base?.gzip, hasBase)} | ${row.budgetKb} kB ${row.over ? "❌" : "✅"} |`
      ),
      "",
      over.length > 0
        ? `**Over budget:** ${over.map(row => row.name).join(", ")}. Shrink the bundle or raise the budget in \`scripts/bundle-size.ts\`.`
        : "All packages within budget.",
    ].join("\n")
  )

  if (over.length > 0) process.exitCode = 1
}

if (values.docs) {
  await writeDocsSizes(values.docs)
} else if (values["out-json"]) {
  await writeSizesJson(values["out-json"])
} else {
  await report()
}
