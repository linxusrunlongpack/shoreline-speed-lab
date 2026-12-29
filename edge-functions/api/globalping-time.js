export function onRequest({ request }) {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response(null, { status: 405, headers: { Allow: 'GET, HEAD' } })
  }
  return Response.json({ service: 'shoreline', utc: new Date().toISOString() }, {
    headers: { 'Cache-Control': 'private, no-store' }
  })
}
