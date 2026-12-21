import { FC, useEffect, useState } from 'react';

import { ArrowUp as ArrowUpIcon } from '@phosphor-icons/react';

import { scrollToTop } from '@/lib/scrollUtils';
import { cn } from '@/lib/utils';

export const BackToTop: FC = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let ticking = false;

    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          setVisible(window.scrollY > 360);
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <button
      type='button'
      onClick={scrollToTop}
      aria-label='Scroll back to top'
      className={cn(
        'bg-kapwa-bg-brand-default hover:bg-kapwa-bg-brand-hover focus-visible:ring-kapwa-border-focus fixed right-4 bottom-5 z-40 flex h-11 w-11 transform-gpu cursor-pointer items-center justify-center rounded-full text-white shadow-lg transition-[opacity,transform,background-color] duration-200 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none sm:right-6 sm:bottom-6',
        visible
          ? 'translate-y-0 opacity-100'
          : 'pointer-events-none translate-y-3 opacity-0'
      )}
    >
      <ArrowUpIcon className='h-5 w-5' />
    </button>
  );
};
