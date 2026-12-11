import { useLayoutEffect } from 'react';

import { useLocation } from 'react-router-dom';

import { smoothScrollToElement } from '@/lib/scrollUtils';

export const ScrollToTop = () => {
  const { pathname, hash } = useLocation();

  useLayoutEffect(() => {
    if (hash) {
      const targetId = decodeURIComponent(hash.slice(1));
      const frame = requestAnimationFrame(() => {
        smoothScrollToElement(targetId);
      });
      return () => cancelAnimationFrame(frame);
    }

    window.scrollTo({
      top: 0,
      left: 0,
      behavior: 'instant',
    });
  }, [pathname, hash]);

  return null;
};
