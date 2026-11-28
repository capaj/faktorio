import { createMcpHandler, McpServer } from '@modelcontextprotocol/server'
import { findFaktorioResource } from '../src/lib/faktorioResources'
import { serverInfo } from '../public/.well-known/mcp/server-card.json'

const mcp = createMcpHandler(() => {
  const server = new McpServer(serverInfo)
  const { name, description, inputSchema, execute } = findFaktorioResource
  server.registerTool(
    name,
    {
      description,
      inputSchema,
      annotations: { readOnlyHint: true, openWorldHint: false }
    },
    async (input) => ({
      content: [{ type: 'text', text: JSON.stringify(execute(input)) }]
    })
  )
  return server
})

export function onRequest({ request }: { request: Request }) {
  const origin = request.headers.get('Origin')
  if (origin !== null && origin !== new URL(request.url).origin) {
    return new Response('Forbidden origin', { status: 403 })
  }
  return mcp.fetch(request)
}
