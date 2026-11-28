import { z } from 'zod'
import { findFaktorioResource } from './faktorioResources'

type WebMcpHost = {
  modelContext?: {
    registerTool(
      tool: {
        name: string
        description: string
        inputSchema: object
        annotations: { readOnlyHint: boolean }
        execute(input: unknown): Promise<unknown>
      },
      options: { signal: AbortSignal }
    ): Promise<void> | void
  }
}

export function registerFaktorioWebMcp() {
  const modelContext =
    (document as Document & WebMcpHost).modelContext ??
    (navigator as Navigator & WebMcpHost).modelContext
  if (typeof modelContext?.registerTool !== 'function') return

  const controller = new AbortController()
  const { name, description, inputSchema, execute } = findFaktorioResource
  const register = async () => {
    await modelContext.registerTool(
      {
        name,
        description,
        inputSchema: z.toJSONSchema(inputSchema),
        annotations: { readOnlyHint: true },
        execute: async (input) => execute(inputSchema.parse(input))
      },
      { signal: controller.signal }
    )
  }
  register().catch((error) => {
    if (!controller.signal.aborted)
      console.warn('WebMCP registration failed', error)
  })

  return () => controller.abort()
}
