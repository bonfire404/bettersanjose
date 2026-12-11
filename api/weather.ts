const SAN_JOSE_COORDS = {
  name: 'San Jose',
  lat: 10.74679,
  lon: 121.94148,
};

interface OpenMeteoResponse {
  current?: {
    temperature_2m?: number;
    relative_humidity_2m?: number;
    weather_code?: number;
    wind_speed_10m?: number;
    surface_pressure?: number;
  };
  hourly?: {
    time?: string[];
    temperature_2m?: number[];
    weather_code?: number[];
  };
}

function mapWmoToOwm(code: number): { description: string; icon: string } {
  if (code === 0) return { description: 'clear sky', icon: '01d' };
  if (code === 1 || code === 2)
    return { description: 'partly cloudy', icon: '02d' };
  if (code === 3) return { description: 'overcast clouds', icon: '04d' };
  if (code >= 45 && code <= 48) return { description: 'foggy', icon: '50d' };
  if (code >= 51 && code <= 57)
    return { description: 'light drizzle', icon: '09d' };
  if (code >= 61 && code <= 67) return { description: 'rain', icon: '10d' };
  if (code >= 71 && code <= 77) return { description: 'snow', icon: '13d' };
  if (code >= 80 && code <= 82)
    return { description: 'rain showers', icon: '09d' };
  if (code >= 95) return { description: 'thunderstorm', icon: '11d' };
  return { description: 'scattered clouds', icon: '03d' };
}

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

  try {
    const meteoUrl =
      `https://api.open-meteo.com/v1/forecast` +
      `?latitude=${SAN_JOSE_COORDS.lat}&longitude=${SAN_JOSE_COORDS.lon}` +
      `&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,surface_pressure` +
      `&hourly=temperature_2m,weather_code` +
      `&wind_speed_unit=ms&timezone=Asia%2FManila&forecast_days=2`;

    const response = await fetch(meteoUrl, { signal: request.signal });
    if (!response.ok) {
      throw new Error(`Open-Meteo returned HTTP ${response.status}`);
    }

    const meteo = (await response.json()) as OpenMeteoResponse;
    const currentCondition = mapWmoToOwm(meteo.current?.weather_code ?? 1);

    const nowSec = Math.floor(Date.now() / 1000);
    const times = meteo.hourly?.time ?? [];
    const temps = meteo.hourly?.temperature_2m ?? [];
    const codes = meteo.hourly?.weather_code ?? [];

    const hourly: Array<{ dt: number; temp: number; icon: string }> = [];
    for (let i = 0; i < times.length && hourly.length < 4; i += 3) {
      const dt = Math.floor(new Date(times[i]).getTime() / 1000);
      if (dt >= nowSec - 1800) {
        hourly.push({
          dt,
          temp: temps[i] ?? meteo.current?.temperature_2m ?? 30,
          icon: mapWmoToOwm(codes[i] ?? 1).icon,
        });
      }
    }

    const payload = {
      san_jose: {
        name: SAN_JOSE_COORDS.name,
        main: {
          temp: meteo.current?.temperature_2m ?? 30,
          humidity: meteo.current?.relative_humidity_2m ?? 78,
          pressure: meteo.current?.surface_pressure ?? 1012,
        },
        weather: [currentCondition],
        wind: {
          speed: meteo.current?.wind_speed_10m ?? 3.5,
        },
        visibility: 10000,
        hourly,
      },
    };

    return new Response(JSON.stringify(payload), {
      headers: {
        ...corsHeaders,
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control':
          'public, max-age=1800, s-maxage=1800, stale-while-revalidate=3600',
      },
    });
  } catch (error: unknown) {
    console.error('[api/weather] Weather fetch error:', error);
    return new Response(
      JSON.stringify({
        error:
          error instanceof Error
            ? error.message
            : 'Failed to fetch weather data',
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
