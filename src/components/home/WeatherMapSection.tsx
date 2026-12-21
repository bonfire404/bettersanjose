import { useEffect, useRef, useState } from 'react';

import { HourlyForecast, WeatherData } from '@/types';
import L from 'leaflet';
// Fix Leaflet default marker icon issue in Vite
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';
import 'leaflet/dist/leaflet.css';
import { Cloud, CloudRain as CloudDrizzle, CloudLightning, CloudMoon, CloudRain, CloudSnow, CloudSun, Drop as Droplet, Hand, Icon as LucideIcon, MapPin, Moon, Sun, Wind } from '@phosphor-icons/react';
import { useTranslation } from 'react-i18next';

import { Card, CardContent } from '@/components/ui/Card';
import { WeatherWidgetSkeleton } from '@/components/ui/Skeletons';

import { config } from '@/lib/lguConfig';
import { fetchWeatherData } from '@/lib/weather';

const DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

L.Marker.prototype.options.icon = DefaultIcon;

const lucideIconMap: Record<string, LucideIcon> = {
  Sun,
  Moon,
  CloudSun,
  CloudMoon,
  Cloud,
  CloudDrizzle,
  CloudRain,
  CloudLightning,
  CloudSnow,
};

interface LeafletHTMLElement extends HTMLElement {
  _leaflet_id?: number;
}

export default function WeatherMapSection() {
  const { t } = useTranslation('common');
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [shouldInitMap, setShouldInitMap] = useState(false);
  const [isTouchDevice] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(pointer: coarse)').matches
  );
  const [mobileMapInteractive, setMobileMapInteractive] = useState(false);

  const sectionRef = useRef<HTMLElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);

  // Lazy-activate map when user scrolls within 350px of section
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setShouldInitMap(true);
      return;
    }

    const observer = new IntersectionObserver(
      entries => {
        if (entries.some(entry => entry.isIntersecting)) {
          setShouldInitMap(true);
          observer.disconnect();
        }
      },
      { rootMargin: '350px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Fetch weather data
  useEffect(() => {
    const getWeather = async () => {
      try {
        setLoading(true);
        const data = await fetchWeatherData();
        const cityWeather = data[0];
        setWeather(cityWeather);
      } catch (err: unknown) {
        setError(
          err instanceof Error ? err.message : 'Failed to fetch weather data'
        );
      } finally {
        setLoading(false);
      }
    };
    getWeather();
  }, []);

  // Initialize Leaflet map once near viewport
  useEffect(() => {
    if (!shouldInitMap) return;

    const container = document.getElementById('map-container');
    if (!container) return;

    const containerLeaflet = container as LeafletHTMLElement;
    if (containerLeaflet._leaflet_id) {
      containerLeaflet.innerHTML = '';
      delete containerLeaflet._leaflet_id;
    }

    let mapInstance: L.Map | null = null;

    try {
      mapInstance = L.map(container, {
        center: [
          config.location.coordinates.lat,
          config.location.coordinates.lon,
        ],
        zoom: 15,
        scrollWheelZoom: false,
        dragging: !isTouchDevice,
        zoomControl: true,
        keyboard: true,
        keyboardPanDelta: 80,
      });

      mapRef.current = mapInstance;

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19,
      }).addTo(mapInstance);

      const customPin = L.divIcon({
        className: 'custom-map-pin',
        html: `<div style="
          background-color: #059669;
          width: 32px;
          height: 32px;
          border-radius: 50% 50% 50% 0;
          transform: rotate(-45deg);
          display: flex;
          align-items: center;
          justify-content: center;
          border: 2.5px solid #ffffff;
          box-shadow: 0 4px 8px rgba(0,0,0,0.35);
        ">
          <div style="
            width: 10px;
            height: 10px;
            background-color: #ffffff;
            border-radius: 50%;
          "></div>
        </div>`,
        iconSize: [32, 32],
        iconAnchor: [16, 32],
        popupAnchor: [0, -32],
      });

      const marker = L.marker(
        [config.location.coordinates.lat, config.location.coordinates.lon],
        { icon: customPin }
      ).addTo(mapInstance);

      const popupContent = document.createElement('div');
      popupContent.textContent = `${config.lgu.fullName} Municipal Hall`;
      const popupSub = document.createElement('div');
      popupSub.textContent = `${config.lgu.province}, Philippines`;
      popupContent.appendChild(popupSub);
      marker.bindPopup(popupContent);

      const resizeTimer = setTimeout(() => {
        mapInstance?.invalidateSize();
      }, 150);

      return () => {
        clearTimeout(resizeTimer);
        mapRef.current = null;
        if (mapInstance) {
          try {
            mapInstance.remove();
          } catch {
            // Ignore cleanup errors on unmount
          }
        }
      };
    } catch (err) {
      console.error('Map initialization failed:', err);
    }
  }, [shouldInitMap, isTouchDevice]);

  // Toggle mobile touch-dragging dynamically so vertical scrolling stays smooth
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !isTouchDevice) return;
    if (mobileMapInteractive) {
      map.dragging.enable();
    } else {
      map.dragging.disable();
    }
  }, [mobileMapInteractive, isTouchDevice]);

  const hourlyForecast: HourlyForecast[] =
    weather?.hourly && weather.hourly.length > 0
      ? weather.hourly.slice(0, 4)
      : Array.from({ length: 4 }, (_, i) => ({
          hour: `${i + 1}PM`,
          temperature: weather?.temperature ?? 30,
          icon: weather?.icon ?? 'Sun',
        }));

  const WeatherIcon = weather ? lucideIconMap[weather.icon || 'Sun'] : Sun;

  return (
    <section
      ref={sectionRef}
      className='border-kapwa-border-weak bg-kapwa-bg-surface border-t py-10 md:py-16'
    >
      <div className='container mx-auto px-4'>
        <div className='mb-8 text-center md:mb-12'>
          <h2 className='kapwa-heading-lg text-kapwa-text-strong font-bold'>
            {t('weather.mapTitle', { name: config.lgu.name })}
          </h2>
        </div>

        <div className='grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12'>
          {/* Weather Card */}
          <Card className='w-full lg:col-span-5'>
            <CardContent className='flex h-full flex-col justify-between p-4 sm:p-6'>
              {loading ? (
                <WeatherWidgetSkeleton />
              ) : error ? (
                <p className='text-kapwa-text-danger py-4 text-sm'>{error}</p>
              ) : weather ? (
                <>
                  {/* Top: Temp & Condition */}
                  <div className='mb-5 flex items-center gap-4'>
                    <WeatherIcon className='text-kapwa-text-brand h-12 w-12 shrink-0 sm:h-14 sm:w-14' />
                    <div className='flex flex-col gap-0.5'>
                      <div className='text-kapwa-text-strong text-4xl font-bold tabular-nums sm:text-5xl'>
                        {weather.temperature}°C
                      </div>
                      <div className='text-kapwa-text-support text-sm font-medium capitalize sm:text-base'>
                        {weather.condition}
                      </div>
                      <div className='text-kapwa-text-disabled mt-1 flex items-center gap-1.5 text-xs sm:text-sm'>
                        <MapPin className='h-3.5 w-3.5 shrink-0' />
                        <span>
                          {config.lgu.name}, {config.lgu.province}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Middle: Humidity & Wind */}
                  <div className='text-kapwa-text-support mb-5 flex justify-center gap-6 rounded-xl bg-kapwa-bg-surface-raised py-2.5 text-sm sm:gap-8'>
                    <div className='flex items-center gap-2'>
                      <Droplet className='text-kapwa-text-info h-4 w-4' />
                      <span className='tabular-nums'>{weather.humidity}%</span>
                    </div>
                    <div className='flex items-center gap-2'>
                      <Wind className='text-kapwa-text-disabled h-4 w-4' />
                      <span className='tabular-nums'>
                        {weather.windSpeed} m/s
                      </span>
                    </div>
                  </div>

                  {/* Bottom: Hourly forecast */}
                  <div className='grid grid-cols-4 gap-2'>
                    {hourlyForecast.map((h, idx) => {
                      const IconComp = lucideIconMap[h.icon] || Sun;
                      return (
                        <div
                          key={idx}
                          className='hover:bg-kapwa-bg-surface-brand bg-kapwa-bg-hover flex flex-col items-center gap-1.5 rounded-xl p-2 transition-[transform,background-color] duration-200 hover:-translate-y-0.5 sm:p-3'
                        >
                          <IconComp className='text-kapwa-text-brand h-5 w-5 sm:h-6 sm:w-6' />
                          <div className='text-sm font-bold tabular-nums sm:text-base'>
                            {h.temperature}°
                          </div>
                          <div className='text-kapwa-text-disabled text-[11px] sm:text-xs'>
                            {h.hour}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              ) : (
                <p className='text-kapwa-text-strong'>
                  {t('weather.unavailable')}
                </p>
              )}
            </CardContent>
          </Card>

          {/* Map Container */}
          <div className='border-kapwa-border-weak relative flex w-full flex-col overflow-hidden rounded-2xl border shadow-sm lg:col-span-7'>
            <div
              id='map-container'
              className='z-0 min-h-[260px] w-full flex-1 sm:min-h-[340px]'
              role='application'
              aria-label={`Interactive map of ${config.lgu.fullName} Municipal Hall`}
            >
              <noscript>
                <div className='text-kapwa-text-disabled p-4 text-sm'>
                  JavaScript is required to view the interactive map.
                  <a
                    href={`https://www.openstreetmap.org/?mlat=${config.location.coordinates.lat}&mlon=${config.location.coordinates.lon}#map=15/${config.location.coordinates.lat}/${config.location.coordinates.lon}`}
                    target='_blank'
                    rel='noopener noreferrer'
                    className='text-kapwa-text-brand ml-1 underline'
                  >
                    View {config.lgu.fullName} Municipal Hall on OpenStreetMap
                  </a>
                </div>
              </noscript>
            </div>

            {isTouchDevice && (
              <button
                type='button'
                onClick={() => setMobileMapInteractive(prev => !prev)}
                className='bg-kapwa-bg-surface/95 text-kapwa-text-strong border-kapwa-border-weak absolute top-3 right-3 z-10 inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold shadow-md'
              >
                <Hand className='text-kapwa-text-brand h-3.5 w-3.5' />
                {mobileMapInteractive
                  ? t('weather.lockToScroll')
                  : t('weather.tapToPan')}
              </button>
            )}

            <div className='border-kapwa-border-weak bg-kapwa-bg-surface flex items-center gap-2 border-t p-3'>
              <MapPin className='text-kapwa-text-brand h-5 w-5 shrink-0' />
              <span className='text-kapwa-text-support truncate text-sm font-medium'>
                {t('weather.municipalHall', { name: config.lgu.fullName })}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
