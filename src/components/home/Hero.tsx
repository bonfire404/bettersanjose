import { FC, useMemo, useState } from 'react';

import { Link } from 'react-router-dom';

import Fuse from 'fuse.js';
import { ChartBar as BarChart3Icon, Building as BuildingIcon, CurrencyDollar as DollarSignIcon, FileText as FileTextIcon, Gavel as GavelIcon } from '@phosphor-icons/react';
import { useTranslation } from 'react-i18next';

import { Badge } from '@/components/ui/Badge';
import SearchInput from '@/components/ui/SearchInput';

import mergedServicesData from '@/data/citizens-charter/merged-services.json';
import servicesData from '@/data/services/services.json';

interface Service {
  slug: string;
  service?: string;
  office_name?: string;
  office?: string;
  description?: string;
  category?: { name: string; slug: string };
  subcategory?: { name: string; slug: string };
}

interface MergedService {
  slug: string;
  service: string;
  plainLanguageName?: string;
  officeSlug: string;
}

interface QuickAccessCard {
  title: string;
  description: string;
  to: string;
  icon: JSX.Element;
}

const Hero: FC = () => {
  const { t } = useTranslation('common');
  const [query, setQuery] = useState('');

  const fuse = useMemo(() => {
    return new Fuse(servicesData as Service[], {
      keys: [
        'service',
        'office_name',
        'office',
        'description',
        'category.name',
        'subcategory.name',
      ],
      threshold: 0.3,
    });
  }, []);

  const results = useMemo(() => {
    const trimmed = query.trim();
    if (!trimmed) return [];
    return fuse.search(trimmed, { limit: 5 }).map(r => r.item);
  }, [query, fuse]);

  // Random services from merged-services - using plain language titles
  const randomServices = useMemo(() => {
    const services = mergedServicesData as MergedService[];
    const servicesWithPlainNames = services.filter(s => s.plainLanguageName);
    const shuffled = [...servicesWithPlainNames].sort(
      () => Math.random() - 0.5
    );
    return shuffled.slice(0, 2);
  }, []);

  const quickAccessCards: QuickAccessCard[] = [
    {
      title: t('hero.cards.financialTitle'),
      description: t('hero.cards.financialDesc'),
      to: '/transparency/financial',
      icon: <DollarSignIcon className='h-5 w-5 sm:h-6 sm:w-6' />,
    },
    {
      title: t('hero.cards.infrastructureTitle'),
      description: t('hero.cards.infrastructureDesc'),
      to: '/transparency/infrastructure',
      icon: <BuildingIcon className='h-5 w-5 sm:h-6 sm:w-6' />,
    },
    {
      title: t('hero.cards.legislationTitle'),
      description: t('hero.cards.legislationDesc'),
      to: '/openlgu',
      icon: <GavelIcon className='h-5 w-5 sm:h-6 sm:w-6' />,
    },
    {
      title: t('hero.cards.statisticsTitle'),
      description: t('hero.cards.statisticsDesc'),
      to: '/statistics',
      icon: <BarChart3Icon className='h-5 w-5 sm:h-6 sm:w-6' />,
    },
  ];

  return (
    <section className='relative overflow-hidden bg-emerald-950 py-10 text-white sm:py-14 md:py-20'>
      {/* Async-decoded Municipal Hall Photo Backdrop for fast LCP & smooth scrolling */}
      <img
        src='/logos/sj_municipal.jpg'
        alt=''
        aria-hidden='true'
        fetchPriority='high'
        decoding='async'
        className='pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-55 select-none'
      />
      {/* High-contrast Emerald Gradient Overlay */}
      <div className='pointer-events-none absolute inset-0 bg-gradient-to-r from-emerald-950/90 via-emerald-950/75 to-emerald-900/75' />

      <div className='relative z-10 container mx-auto px-4'>
        <div className='max-w-4xl animate-fade-in'>
          <h1 className='kapwa-heading-xl mb-3 text-white sm:mb-4'>
            {t('hero.title')}
          </h1>
          <p className='kapwa-body-md-default mb-6 max-w-xl text-white/90 sm:mb-8'>
            {t('hero.subtitle')}
          </p>

          {/* Search input */}
          <div className='mb-3 max-w-2xl sm:mb-4'>
            <SearchInput
              value={query}
              onChangeValue={setQuery}
              placeholder={t('hero.searchPlaceholder')}
              size='lg'
            />
          </div>

          {/* Top 5 search results */}
          {query.trim() && results.length > 0 && (
            <div className='bg-kapwa-bg-surface text-kapwa-text-strong mb-4 max-h-80 max-w-2xl overflow-y-auto overscroll-contain rounded-xl border border-white/20 shadow-xl'>
              {results.map(hit => (
                <Link
                  key={hit.slug}
                  to={`/services/${hit.slug}`}
                  className='hover:bg-kapwa-bg-hover border-kapwa-border-weak block border-b p-3.5 transition-colors last:border-none'
                >
                  <strong className='block text-sm sm:text-base'>
                    {hit.service || hit.office_name || hit.office}
                  </strong>
                  {hit.description && (
                    <p className='text-kapwa-text-support kapwa-body-sm-default mt-0.5 line-clamp-2'>
                      {hit.description}
                    </p>
                  )}
                </Link>
              ))}
            </div>
          )}

          {/* Random services - responsive pills */}
          <div className='mt-3 flex flex-wrap gap-2 sm:mt-4'>
            {randomServices.map(service => (
              <Link
                key={service.slug}
                to={`/services/${service.slug}`}
                className='max-w-full'
              >
                <Badge
                  variant='outline'
                  className='max-w-full cursor-pointer border-white/30 bg-white/10 px-3 py-1.5 text-white transition-colors hover:bg-white/20'
                >
                  <FileTextIcon className='h-3.5 w-3.5 shrink-0' />
                  <span className='ml-1.5 truncate'>
                    {service.plainLanguageName || service.service}
                  </span>
                </Badge>
              </Link>
            ))}
          </div>

          {/* Quick Access section */}
          <div className='mt-7 border-t border-white/20 pt-5 sm:mt-8 sm:pt-6'>
            <h2 className='mb-3 text-xs font-bold tracking-wider text-white/80 uppercase'>
              {t('hero.quickAccess')}
            </h2>
            <div className='grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4'>
              {quickAccessCards.map(card => (
                <Link
                  key={card.to}
                  to={card.to}
                  className='group flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-3 transition-colors hover:border-white/25 hover:bg-white/15'
                >
                  <div className='group-hover:text-kapwa-brand-300 shrink-0 text-white transition-colors'>
                    {card.icon}
                  </div>
                  <div className='min-w-0'>
                    <div className='truncate text-xs font-bold text-white sm:text-sm'>
                      {card.title}
                    </div>
                    <div className='truncate text-[11px] text-white/75'>
                      {card.description}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
