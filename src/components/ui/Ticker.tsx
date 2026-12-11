import { FC, useEffect, useState } from 'react';

import {
  DollarSignIcon,
  EuroIcon,
  JapaneseYenIcon,
  LoaderIcon,
  PoundSterlingIcon,
} from 'lucide-react';

import { fetchForexData, getCurrencyIconName } from '../../lib/forex';
import { fetchWeatherData } from '../../lib/weather';
import { ForexRate, WeatherData } from '../../types';

const getCurrencyIcon = (code: string) => {
  const iconName = getCurrencyIconName(code);
  switch (iconName) {
    case 'DollarSign':
      return <DollarSignIcon className='w-4 h-4' />;
    case 'JapaneseYen':
      return <JapaneseYenIcon className='w-4 h-4' />;
    case 'Euro':
      return <EuroIcon className='w-4 h-4' />;
    case 'PoundSterling':
      return <PoundSterlingIcon className='w-4 h-4' />;
    default:
      return null;
  }
};

const Ticker: FC = () => {
  const [forexRates, setForexRates] = useState<ForexRate[]>([]);
  const [weatherData, setWeatherData] = useState<WeatherData[]>([]);
  const [currentRateIndex, setCurrentRateIndex] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [weatherLoading, setWeatherLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [weatherError, setWeatherError] = useState<string | null>(null);

  useEffect(() => {
    const getForexData = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const transformedData = await fetchForexData([
          'USD',
          'EUR',
          'JPY',
          'GBP',
        ]);
        setForexRates(transformedData);
      } catch (error) {
        console.error('Error fetching forex data:', error);
        setError(
          error instanceof Error ? error.message : 'Failed to fetch forex data'
        );
      } finally {
        setIsLoading(false);
      }
    };

    getForexData();
  }, []);

  useEffect(() => {
    const getWeatherData = async () => {
      try {
        setWeatherLoading(true);
        setWeatherError(null);
        const data = await fetchWeatherData();
        setWeatherData(data);
      } catch (error) {
        console.error('Error fetching weather data:', error);
        setWeatherError(
          error instanceof Error
            ? error.message
            : 'Failed to fetch weather data'
        );
      } finally {
        setWeatherLoading(false);
      }
    };

    getWeatherData();
  }, []);

  useEffect(() => {
    if (forexRates.length === 0) return;

    const interval = setInterval(() => {
      setIsAnimating(true);
      setTimeout(() => {
        setCurrentRateIndex(prevIndex => (prevIndex + 1) % forexRates.length);
        setIsAnimating(false);
      }, 500);
    }, 4000);

    return () => clearInterval(interval);
  }, [forexRates.length]);

  if (isLoading && weatherLoading) {
    return (
      <div className='py-1 bg-kapwa-bg-surface-bold px-kapwa-md text-kapwa-text-inverse'>
        <div className='container flex justify-center items-center mx-auto'>
          <LoaderIcon className='mr-2 w-4 h-4 animate-spin' />
          <span className='kapwa-body-xs-default'>Loading data...</span>
        </div>
      </div>
    );
  }

  if (
    (error && weatherError) ||
    (forexRates.length === 0 && weatherData.length === 0)
  ) {
    return null;
  }

  const currentRate = forexRates[currentRateIndex];

  if (!currentRate) return null;

  return (
    <div className='bg-kapwa-blue-950 py-1.5 text-white'>
      <div className='container mx-auto flex items-center justify-between gap-2 px-4 sm:justify-end sm:gap-4'>
        <div className='flex w-full items-center justify-between gap-3 sm:w-auto sm:justify-end sm:gap-4'>
          {/* Forex ticker */}
          <div className='overflow-hidden pr-2 sm:pr-4'>
            <div className='relative flex h-6 items-center'>
              <div
                className={`flex items-center transition-[opacity,transform] duration-200 will-change-[opacity,transform] ${
                  isAnimating
                    ? 'translate-y-2 opacity-0'
                    : 'translate-y-0 opacity-100'
                }`}
              >
                <div className='inline-flex items-center space-x-1 whitespace-nowrap'>
                  <span className='text-kapwa-yellow-400'>
                    {getCurrencyIcon(currentRate.code)}
                  </span>
                  <span className='kapwa-body-xs-default kapwa-body-xs-strong text-white'>
                    {currentRate.code}
                  </span>
                  <span className='kapwa-body-xs-default text-white/90 tabular-nums'>
                    ₱{currentRate.rate.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Weather information */}
          <div className='flex items-center gap-3 border-l border-white/20 pl-3 sm:gap-6 sm:pl-4'>
            {weatherLoading ? (
              <div className='flex items-center space-x-2 whitespace-nowrap'>
                <LoaderIcon className='h-3 w-3 animate-spin text-white/80' />
                <span className='kapwa-body-xs-default text-white/80'>
                  Loading weather...
                </span>
              </div>
            ) : weatherError ? (
              <div className='flex items-center space-x-2 whitespace-nowrap'>
                <span className='kapwa-body-xs-default text-white/80'>
                  Weather unavailable
                </span>
              </div>
            ) : (
              weatherData.slice(0, 4).map(data => (
                <div
                  key={data.location}
                  className='flex items-center gap-1.5 whitespace-nowrap uppercase'
                >
                  <span className='kapwa-body-xs-default kapwa-body-xs-strong text-white/90'>
                    {data.location}
                  </span>
                  <span className='kapwa-body-xs-default text-white tabular-nums'>
                    {data.temperature}°C
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Ticker;
