const headers = { 'Content-Type': 'application/json', 'Cache-Control': 'private, no-store' }
const reply = (status, result) => new Response(JSON.stringify({ result }), { status, headers })

export async function onRequest({ request, env }) {
  if (request.method !== 'POST') return reply(405, 'post_only')
  const secret = env?.LAB_KV_SECRET
  if (!secret || !/^[0-9a-f]{64}$/.test(secret) || typeof SHORELINE_KV === 'undefined') {
    return reply(503, 'disabled')
  }
  const provided = request.headers.get('Authorization') || ''
  const expected = 'Bearer ' + secret
  if (provided.length !== expected.length) return reply(401, 'denied')
  let diff = 0
  for (let i = 0; i < expected.length; i++) {
    diff |= provided.charCodeAt(i) ^ expected.charCodeAt(i)
  }
  if (diff) return reply(401, 'denied')
  if (request.body || new URL(request.url).search) return reply(400, 'no_input')

  const key = 'shoreline:probe'
  try {
    const previous = await SHORELINE_KV.get(key)
    if (previous && Date.now() - Number(previous) < 60000) return reply(429, 'cooldown')
    const value = String(Date.now())
    await SHORELINE_KV.put(key, value)
    const verified = await SHORELINE_KV.get(key)
    return verified === value ? reply(200, 'verified') : reply(409, 'read_mismatch')
  } catch {
    return reply(503, 'unavailable')
  }
}
