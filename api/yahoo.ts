export default async function handler(req: any, res: any) {
  const targetPath = req.url.replace(/^\/api\/yahoo/, '');
  const targetUrl = `https://query1.finance.yahoo.com${targetPath}`;

  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', '*');

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  try {
    const yahooRes = await fetch(targetUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Referer': 'https://finance.yahoo.com',
        'Accept': 'application/json',
      },
    });

    const data = await yahooRes.text();
    res.setHeader('Content-Type', 'application/json');
    return res.status(yahooRes.status).send(data);
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'Failed to fetch Yahoo Finance' });
  }
}
