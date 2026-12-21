import { FC, useState } from 'react';

import { Link } from 'react-router-dom';

import { Warning as AlertTriangleIcon, X as XIcon } from '@phosphor-icons/react';
import { useTranslation } from 'react-i18next';

const DISMISS_KEY = 'bettersj_dev_banner_dismissed';

export const DevelopmentBanner: FC = () => {
  const { t } = useTranslation('common');
  const [dismissed, setDismissed] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(DISMISS_KEY) === 'true';
    } catch {
      return false;
    }
  });

  if (dismissed) return null;

  const handleDismiss = () => {
    setDismissed(true);
    try {
      sessionStorage.setItem(DISMISS_KEY, 'true');
    } catch {
      // Ignore storage errors in restricted contexts
    }
  };

  return (
    <div
      role='status'
      aria-live='polite'
      className='border-b border-amber-300/80 bg-amber-50 text-amber-950'
    >
      <div className='container mx-auto flex items-center justify-between gap-3 px-4 py-2 text-xs sm:text-sm'>
        <div className='flex min-w-0 items-center gap-2'>
          <AlertTriangleIcon
            className='h-4 w-4 shrink-0 text-amber-600'
            aria-hidden='true'
          />
          <p className='leading-snug'>
            <strong className='font-semibold'>{t('banner.title')}</strong>{' '}
            {t('banner.message')}{' '}
            <Link
              to='/contact'
              className='font-medium text-amber-900 underline decoration-amber-600 underline-offset-2 hover:text-amber-700'
            >
              {t('banner.reportUpdate')}
            </Link>
          </p>
        </div>
        <button
          type='button'
          onClick={handleDismiss}
          aria-label={t('banner.dismiss')}
          className='shrink-0 rounded-md p-1 text-amber-700 transition-colors hover:bg-amber-100 hover:text-amber-950 focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:outline-none'
        >
          <XIcon className='h-4 w-4' />
        </button>
      </div>
    </div>
  );
};
