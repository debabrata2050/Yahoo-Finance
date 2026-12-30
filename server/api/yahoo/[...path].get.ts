import { defineHandler } from 'nitro'

export default defineHandler(async (event) => {
  const { pathname, search } = new URL(event.req.url)
  const path = pathname.slice('/api/yahoo'.length)
  if (path !== '/v1/finance/search' && !/^\/v8\/finance\/chart\/[^/]+$/.test(path)) {
    return Response.json({ error: 'Unknown Yahoo endpoint' }, { status: 404 })
  }

  try {
    const upstream = await fetch(`https://query1.finance.yahoo.com${path}${search}`, {
      headers: {
        Accept: 'application/json',
        Referer: 'https://finance.yahoo.com/',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36',
      },
    })
    return new Response(upstream.body, {
      status: upstream.status,
      headers: { 'Content-Type': upstream.headers.get('Content-Type') ?? 'application/json' },
    })
  } catch {
    return Response.json({ error: 'Could not reach Yahoo Finance' }, { status: 502 })
  }
})
