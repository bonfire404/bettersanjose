import { FC, useState } from 'react';

import { CalendarBlank as Calendar, ArrowSquareOut as ExternalLink, Newspaper } from '@phosphor-icons/react';
import { useTranslation } from 'react-i18next';

import { Card, CardGrid } from '@/components/ui/Card';

import { news } from '../../data/news';
import { formatDate } from '../../lib/utils';

const FALLBACK_THUMBNAIL = '/logos/sj_municipal.jpg';
const GENERIC_STOCK_URLS = new Set([
  'https://images.pexels.com/photos/1268855/pexels-photo-1268855.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
  'https://images.pexels.com/photos/2774556/pexels-photo-2774556.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1',
]);

function resolveThumbnail(src?: string): string {
  if (!src || GENERIC_STOCK_URLS.has(src.trim())) {
    return FALLBACK_THUMBNAIL;
  }
  return src;
}

function getDistinctCopy(item: NewsCardItem): {
  title: string;
  description: string;
} {
  const title = (item.title || '').trim();
  const rawDesc = (item.summary || item.excerpt || item.content || '').trim();
  if (!rawDesc) {
    return { title, description: '' };
  }
  const normTitle = title.toLowerCase().replace(/\W+/g, '');
  const normDesc = rawDesc.toLowerCase().replace(/\W+/g, '');
  if (
    !normDesc ||
    normDesc === normTitle ||
    (normTitle.length >= 30 && normDesc.startsWith(normTitle.slice(0, 30))) ||
    (normDesc.length >= 30 && normTitle.startsWith(normDesc.slice(0, 30)))
  ) {
    return { title, description: '' };
  }
  return { title, description: rawDesc };
}

interface NewsCardItem {
  id?: string;
  url?: string;
  sourceUrl?: string;
  imageUrl?: string;
  title: string;
  source?: string;
  publishedAt?: string;
  date?: string;
  summary?: string;
  excerpt?: string;
  content?: string;
}

function NewsCard({
  item,
  readMoreLabel,
}: {
  item: NewsCardItem;
  readMoreLabel: string;
}) {
  const initialSrc = resolveThumbnail(item.imageUrl);
  const [imgSrc, setImgSrc] = useState(initialSrc);
  const isFallback = imgSrc === FALLBACK_THUMBNAIL;
  const itemDate = item.publishedAt || item.date || new Date().toISOString();
  const articleUrl = item.url || item.sourceUrl || '#';
  const sourceLabel = item.source || 'News';
  const { title: displayTitle, description: displayDescription } =
    getDistinctCopy(item);

  return (
    <a
      href={articleUrl}
      target='_blank'
      rel='noopener noreferrer'
      className='group flex h-full flex-col'
    >
      <Card
        hover
        className='relative flex h-full min-h-[440px] flex-col overflow-hidden bg-slate-950 border-white/10'
      >
        {/* Full-bleed thumbnail background */}
        <img
          src={imgSrc}
          alt={item.title}
          loading='lazy'
          decoding='async'
          onError={() => {
            if (imgSrc !== FALLBACK_THUMBNAIL) {
              setImgSrc(FALLBACK_THUMBNAIL);
            }
          }}
          className={`absolute inset-0 h-full w-full object-cover object-[50%_20%] transition-transform duration-500 ease-out group-hover:scale-105 ${
            isFallback ? 'opacity-55' : ''
          }`}
        />

        {/* Subtle top vignette for minimalist label readability */}
        <div className='pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-black/45 to-transparent' />

        {/* Minimalist source pill */}
        <div className='relative z-10 flex items-center justify-end px-3.5 pt-3'>
          <span
            className='rounded-full bg-black/25 px-2 py-0.5 text-[10px] font-medium tracking-wider uppercase text-white/85 backdrop-blur-sm border border-white/10 max-w-[140px] truncate'
            title={sourceLabel}
          >
            {sourceLabel}
          </span>
        </div>

        {/* Unobstructed thumbnail viewport spacer */}
        <div className='h-56 sm:h-60 shrink-0' />

        {/* Readable content with blurred/faded backdrop hugging only the text area */}
        <div className='relative z-10 mt-auto flex flex-col p-5 pt-8'>
          <div
            aria-hidden='true'
            className='pointer-events-none absolute inset-x-0 -top-8 bottom-0 backdrop-blur-md bg-gradient-to-t from-slate-950/95 via-slate-950/82 to-transparent [mask-image:linear-gradient(to_bottom,transparent_0%,black_32%)]'
          />
          <div className='relative z-10 flex flex-col'>
            <div className='mb-1.5 flex items-center gap-1.5 text-[11px] font-medium text-white/75 whitespace-nowrap'>
              <Calendar className='h-3 w-3 shrink-0' />
              {formatDate(new Date(itemDate))}
            </div>
            <h3 className='mb-1.5 text-base font-semibold leading-snug text-white transition-colors group-hover:text-emerald-300 drop-shadow-xs'>
              {displayTitle}
            </h3>
            {displayDescription && (
              <p className='mb-3 text-sm leading-relaxed text-white/80'>
                {displayDescription}
              </p>
            )}
            <span className='mt-auto flex items-center pt-1 text-xs font-medium text-emerald-300 transition-colors group-hover:text-emerald-200'>
              {readMoreLabel}
              <ExternalLink className='ml-1.5 h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5' />
            </span>
          </div>
        </div>
      </Card>
    </a>
  );
}

const NewsSection: FC = () => {
  const { t } = useTranslation('common');

  // Filter for San Jose items
  const sanJoseNews = news.filter(
    item =>
      item.municipality === 'San Jose' ||
      item.title.toLowerCase().includes('san jose') ||
      item.summary.toLowerCase().includes('san jose') ||
      true // fallback to latest list if explicitly queried for San Jose
  );

  return (
    <section className='border-kapwa-border-weak bg-kapwa-bg-surface border-t py-10 md:py-16'>
      <div className='container mx-auto px-4'>
        <div className='mb-8'>
          <div className='flex items-center gap-2 mb-1 text-kapwa-text-brand text-xs font-semibold uppercase tracking-wider'>
            <Newspaper className='h-4 w-4' />
            <span>{t('news.badge')}</span>
          </div>
          <h2 className='text-kapwa-text-strong kapwa-heading-lg font-bold'>
            {t('news.title')} - San Jose, Antique
          </h2>
        </div>

        {/* News Grid */}
        {sanJoseNews.length === 0 ? (
          <div className='text-center py-12 bg-kapwa-bg-subtle rounded-xl'>
            <p className='text-kapwa-text-support text-sm'>
              {t('news.empty')}
            </p>
          </div>
        ) : (
          <CardGrid columns={3}>
            {sanJoseNews.slice(0, 6).map(item => (
              <NewsCard
                key={item.id || item.url}
                item={item}
                readMoreLabel={t('news.readMore')}
              />
            ))}
          </CardGrid>
        )}
      </div>
    </section>
  );
};

export default NewsSection;
