export function onRequest({ request }) {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response(null, { status: 405, headers: { Allow: 'GET, HEAD' } })
  }
  const payload = JSON.stringify({ service: 'shoreline', utc: new Date().toISOString() })
  return new Response(payload, {
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'private, no-store' }
  })
}
