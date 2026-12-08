import { vi } from "vite-plus/test"

export const prefetch = vi.fn<(url: string) => void>()
