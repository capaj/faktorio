type HomepageContext = {
  request: Request
  env: { ASSETS: { fetch(request: Request): Promise<Response> } }
  next(): Promise<Response>
}

const discoveryLinks = [
  '</.well-known/api-catalog>; rel="api-catalog"; type="application/linkset+json"',
  '<https://api.faktorio.cz/swagger>; rel="service-doc"',
  '</.well-known/ai-catalog.json>; rel="describedby"; type="application/json"'
].join(', ')

function prefersMarkdown(accept: string) {
  const preferences = new Map<string, number>()
  for (const entry of accept.toLowerCase().split(',')) {
    const [type, ...parameters] = entry.trim().split(/\s*;\s*/)
    const weight = parameters.find((parameter) => parameter.startsWith('q='))
    const quality = weight === undefined ? 1 : Number(weight.slice(2))
    if (quality >= 0 && quality <= 1) preferences.set(type, quality)
  }

  const markdown = preferences.get('text/markdown') ?? 0
  const html =
    preferences.get('text/html') ??
    preferences.get('text/*') ??
    preferences.get('*/*') ??
    0
  return markdown > 0 && markdown >= html
}

export async function onRequestGet({ request, env, next }: HomepageContext) {
  const response = prefersMarkdown(request.headers.get('Accept') ?? '')
    ? await env.ASSETS.fetch(
        new Request(new URL('/index.md', request.url), request)
      )
    : await next()

  const headers = new Headers(response.headers)
  headers.append('Link', discoveryLinks)
  headers.append('Vary', 'Accept')
  return new Response(response.body, { status: response.status, headers })
}

export const onRequestHead = onRequestGet
