export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Handle /api/yahoo requests
    if (url.pathname.startsWith('/api/yahoo')) {
      if (request.method === 'OPTIONS') {
        return new Response(null, {
          status: 204,
          headers: {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
            'Access-Control-Allow-Headers': '*',
          },
        });
      }

      const yahooPath = url.pathname.replace(/^\/api\/yahoo/, '') + url.search;
      const targetUrl = `https://query1.finance.yahoo.com${yahooPath}`;

      try {
        const yahooRes = await fetch(targetUrl, {
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            'Referer': 'https://finance.yahoo.com',
            'Accept': 'application/json',
          },
        });

        const body = await yahooRes.text();
        return new Response(body, {
          status: yahooRes.status,
          headers: {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
          },
        });
      } catch (err) {
        return new Response(JSON.stringify({ error: err.message || 'Failed to fetch Yahoo Finance' }), {
          status: 500,
          headers: {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',
          },
        });
      }
    }

    // Pass all other requests to static assets in dist
    if (env && env.ASSETS) {
      return env.ASSETS.fetch(request);
    }

    return fetch(request);
  },
};
