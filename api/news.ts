function getCorsHeaders(origin: string | null): Record<string, string> {
  const isAllowed =
    origin &&
    (origin === 'https://bettersj.org' ||
      origin === 'https://www.bettersj.org' ||
      origin.endsWith('.vercel.app') ||
      origin.startsWith('http://localhost:'));

  return {
    'Access-Control-Allow-Origin': isAllowed ? origin : '*',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
  };
}

export async function OPTIONS(request: Request): Promise<Response> {
  const origin = request.headers.get('Origin');
  return new Response(null, {
    status: 204,
    headers: getCorsHeaders(origin),
  });
}

export async function GET(request: Request): Promise<Response> {
  const origin = request.headers.get('Origin');
  const corsHeaders = getCorsHeaders(origin);

  const url = new URL(request.url);
  const municipality = url.searchParams.get('municipality') || 'all';

  let query = 'site:brigadanews.ph Antique';
  if (municipality && municipality !== 'all') {
    query = `${municipality} Antique news Philippines`;
  }

  const encodedQuery = encodeURIComponent(query);
  const feedUrl = `https://news.google.com/rss/search?q=${encodedQuery}&hl=en-PH&gl=PH&ceid=PH:en`;

  try {
    const rssResponse = await fetch(feedUrl, {
      signal: request.signal,
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
      },
    });

    if (!rssResponse.ok) {
      throw new Error(`RSS fetch failed with status ${rssResponse.status}`);
    }

    const xmlText = await rssResponse.text();

    return new Response(
      JSON.stringify({
        success: true,
        municipality,
        query,
        rawXmlLength: xmlText.length,
      }),
      {
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control':
            'public, max-age=1800, s-maxage=1800, stale-while-revalidate=3600',
        },
      }
    );
  } catch (error: unknown) {
    console.error('[api/news] RSS fetch error:', error);
    return new Response(
      JSON.stringify({
        success: false,
        error:
          error instanceof Error
            ? error.message
            : 'Failed to fetch regional news',
      }),
      {
        status: 500,
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json; charset=utf-8',
        },
      }
    );
  }
}
