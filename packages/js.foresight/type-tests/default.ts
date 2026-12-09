import { expectTypeOf } from "vite-plus/test"
import type { ForesightElementState, ForesightMeta, ForesightOptions } from "js.foresight"

expectTypeOf<ForesightMeta>().toEqualTypeOf<Record<string, unknown>>()
expectTypeOf<ForesightElementState["meta"]>().toEqualTypeOf<Record<string, unknown>>()
expectTypeOf<ForesightOptions["meta"]>().toEqualTypeOf<Record<string, unknown> | undefined>()
