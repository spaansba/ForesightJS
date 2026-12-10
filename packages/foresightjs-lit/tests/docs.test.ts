import { readdirSync, readFileSync } from "node:fs"
import { join, relative } from "node:path"
import { fileURLToPath } from "node:url"
import ts from "typescript"
import { expect, it } from "vite-plus/test"

const root = fileURLToPath(new URL("..", import.meta.url))
const docsDir = join(root, "../docs/docs/lit")

const markdownFiles = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap(entry =>
    entry.isDirectory()
      ? markdownFiles(join(dir, entry.name))
      : entry.name.endsWith(".md")
        ? [join(dir, entry.name)]
        : []
  )

const placeholders =
  "declare function prefetch(url: string): Promise<unknown>\ndeclare function handlePrefetch(): void\n"

const snippets = [...markdownFiles(docsDir), join(root, "README.md")].flatMap(file =>
  [...readFileSync(file, "utf8").matchAll(/```ts[^\n]*\n([\s\S]*?)```/g)]
    .map(match => match[1])
    .filter(code => code.includes("@foresightjs/lit") && /^import /m.test(code))
    .map((code, index) => ({
      name: `${relative(join(root, ".."), file).replaceAll(/[/.]/g, "_")}_${index}.ts`,
      code: `${placeholders}${code}\nexport {}\n`,
    }))
)

it("type checks every complete Lit code sample in the docs and README", () => {
  expect(snippets.length).toBeGreaterThan(5)

  const options: ts.CompilerOptions = {
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    lib: ["lib.es2022.d.ts", "lib.dom.d.ts", "lib.dom.iterable.d.ts"],
    strict: true,
    noEmit: true,
    skipLibCheck: true,
    useDefineForClassFields: true,
    baseUrl: root,
    paths: {
      "@foresightjs/lit": ["src/index.ts"],
      "js.foresight": ["../js.foresight/src/index.ts"],
    },
  }

  const sources = new Map(
    snippets.map(({ name, code }) => [join(root, "docs-samples", name), code])
  )
  const host = ts.createCompilerHost(options)
  const readFile = host.readFile.bind(host)
  host.readFile = file => sources.get(file) ?? readFile(file)
  const fileExists = host.fileExists.bind(host)
  host.fileExists = file => sources.has(file) || fileExists(file)

  const program = ts.createProgram([...sources.keys()], options, host)
  const errors = ts
    .getPreEmitDiagnostics(program)
    .filter(diagnostic => diagnostic.file && sources.has(diagnostic.file.fileName))
    .map(
      diagnostic =>
        `${relative(root, diagnostic.file!.fileName)}: ${ts.flattenDiagnosticMessageText(diagnostic.messageText, "\n")}`
    )

  expect(errors).toEqual([])
})
