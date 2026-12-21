import { FC, useEffect, useState } from 'react';

import { Link, useLocation } from 'react-router-dom';

import { CaretDown as ChevronDownIcon, List as MenuIcon, MagnifyingGlass as SearchIcon, X as XIcon } from '@phosphor-icons/react';
import { useTranslation } from 'react-i18next';

import { Button } from '@bettergov/kapwa/button';

import { config } from '@/lib/lguConfig';
import { cn } from '@/lib/utils';

import { mainNavigation } from '../../data/navigation';
import { LANGUAGES } from '../../i18n/languages';
import { LanguageType } from '../../types';

export const Navbar: FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeMobileSubmenu, setActiveMobileSubmenu] = useState<string | null>(
    null
  );
  const [hoveredDropdown, setHoveredDropdown] = useState<string | null>(null);
  const { t, i18n } = useTranslation('common');
  const location = useLocation();

  const toggleMenu = () => {
    setIsOpen(!isOpen);
    if (isOpen) setActiveMobileSubmenu(null);
  };

  useEffect(() => {
    setIsOpen(false);
    setActiveMobileSubmenu(null);
    setHoveredDropdown(null);
  }, [location.pathname]);

  useEffect(() => {
    if (!isOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  const closeMenu = () => {
    setIsOpen(false);
    setActiveMobileSubmenu(null);
    setHoveredDropdown(null);
  };

  const changeLanguage = (newLanguage: LanguageType) => {
    i18n.changeLanguage(newLanguage);
  };

  const isActiveRoute = (href: string) => {
    const path = location.pathname.replace(/\/$/, '');
    const target = href.replace(/\/$/, '');
    return path === target || (target !== '' && path.startsWith(target + '/'));
  };

  return (
    <nav
      className='sticky top-0 z-50 transform-gpu border-b border-kapwa-border-weak bg-kapwa-bg-surface/95 shadow-xs backdrop-blur-xs'
      role='navigation'
    >
      {/* 1. TOP BAR: Responsive & Aligned Right */}
      <div className='border-b border-kapwa-border-weak bg-kapwa-bg-surface-raised'>
        <div className='container px-4 mx-auto'>
          <div className='flex gap-3 justify-end items-center h-10 sm:gap-4 md:gap-6'>
            <Link
              to='/join-us'
              className='text-kapwa-text-brand hover:text-kapwa-text-link-hover hidden text-[10px] font-bold tracking-widest whitespace-nowrap uppercase md:inline-flex md:text-xs'
            >
              🚀 {t('navbar.joinUs')}
            </Link>
            <Link
              to='/about'
              className='hover:text-kapwa-text-brand hidden text-[10px] font-bold tracking-widest whitespace-nowrap text-kapwa-text-support uppercase md:inline-flex md:text-xs'
            >
              {t('navbar.about')}
            </Link>
            <a
              href={config.lgu.officialWebsite}
              target='_blank'
              rel='noreferrer'
              className='hover:text-kapwa-text-brand inline-flex text-[9px] font-bold tracking-widest whitespace-nowrap text-kapwa-text-support uppercase sm:text-[10px] md:text-xs'
            >
              <span className='inline sm:hidden'>
                {t('navbar.officialGovShort')}
              </span>
              <span className='hidden sm:inline'>
                {t('navbar.officialGov')}
              </span>
            </a>
            <Link
              to='https://hotlines.bettergov.ph/?city=san%20jose&province=antique'
              className='hover:text-kapwa-text-brand inline-flex text-[9px] font-bold tracking-widest whitespace-nowrap text-kapwa-text-support uppercase sm:text-[10px] md:text-xs'
            >
              {t('navbar.hotlines')}
            </Link>
            <div className='flex items-center pl-2 border-l shrink-0 border-kapwa-border-weak'>
              <select
                aria-label={t('navbar.selectLanguage')}
                value={i18n.language}
                onChange={e => changeLanguage(e.target.value as LanguageType)}
                className='cursor-pointer bg-transparent text-[9px] font-bold tracking-widest text-kapwa-text-support uppercase outline-none sm:text-[10px] md:text-xs'
              >
                {Object.entries(LANGUAGES).map(([code, lang]) => (
                  <option key={code} value={code}>
                    {lang.nativeName}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* 2. MAIN NAV: Desktop Dropdowns + Mobile Toggle */}
      <div className='container px-4 mx-auto'>
        <div className='flex justify-between items-center h-16 md:h-20'>
          {/* Brand/Logo Section */}
          <Link
            to='/'
            className='group flex h-full max-w-[60vw] min-w-0 flex-col justify-center py-1 sm:max-w-none'
            onClick={closeMenu}
          >
            <div className='overflow-visible py-1'>
              <img
                src={config.lgu.logoPath}
                alt={`${config.portal.name} Logo`}
                decoding='async'
                fetchPriority='high'
                className='h-12 w-auto origin-left scale-150 -translate-y-1 object-contain object-left transition-transform duration-200 group-hover:scale-160 sm:h-16 sm:scale-175 sm:group-hover:scale-185 md:h-20 md:scale-200 md:-translate-y-2'
              />
            </div>
          </Link>

          {/* Desktop Menu */}
          <div className='hidden items-center space-x-1 lg:flex xl:space-x-4'>
            {mainNavigation.map(item => {
              const active = isActiveRoute(item.href);
              const hasChildren = item.children && item.children.length > 0;

              return (
                <div
                  key={item.label}
                  className='flex relative items-center h-full'
                  onMouseEnter={() =>
                    hasChildren && setHoveredDropdown(item.label)
                  }
                  onMouseLeave={() => setHoveredDropdown(null)}
                >
                  <Link
                    to={item.href}
                    className={cn(
                      'flex gap-1 items-center px-3 py-2 text-sm font-bold tracking-widest uppercase border-b-2 transition-all',
                      active
                        ? 'text-kapwa-text-brand border-kapwa-border-brand'
                        : 'border-transparent hover:text-kapwa-text-brand text-kapwa-text-strong'
                    )}
                  >
                    {t(`navbar.${item.label.toLowerCase()}`)}
                    {hasChildren && (
                      <ChevronDownIcon
                        className={cn(
                          'h-3 w-3 transition-transform',
                          hoveredDropdown === item.label && 'rotate-180'
                        )}
                      />
                    )}
                  </Link>

                  {/* Desktop Dropdown Menu */}
                  {hasChildren && hoveredDropdown === item.label && (
                    <div className='absolute left-0 top-full py-2 w-64 rounded-b-xl border shadow-xl duration-200 animate-in fade-in slide-in-from-top-2 border-kapwa-border-weak bg-kapwa-bg-surface'>
                      {item.children?.map(child => (
                        <Link
                          key={child.label}
                          to={child.href}
                          className='block px-5 py-3 text-xs font-bold tracking-wider uppercase transition-colors hover:bg-kapwa-bg-surface-raised hover:text-kapwa-text-link-hover text-kapwa-text-strong'
                          onClick={closeMenu}
                        >
                          {child.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
            <Link
              to='/search'
              className='p-3 ml-4 transition-colors hover:text-kapwa-text-brand text-kapwa-text-strong'
              aria-label='Search'
            >
              <SearchIcon className='w-5 h-5' />
            </Link>
          </div>

          {/* Mobile Buttons */}
          <div className='flex gap-1 items-center lg:hidden'>
            <Link
              to='/search'
              className='p-3 text-kapwa-text-strong'
              aria-label='Search'
            >
              <SearchIcon className='w-6 h-6' />
            </Link>
            <Button
              onClick={toggleMenu}
              variant='ghost'
              aria-label='Toggle Menu'
              className='p-3 rounded-xl bg-kapwa-bg-surface-raised text-kapwa-text-strong'
            >
              {isOpen ? (
                <XIcon className='w-6 h-6' />
              ) : (
                <MenuIcon className='w-6 h-6' />
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* 3. MOBILE MENU OVERLAY: RESTORED NESTING */}
      {isOpen && (
        <div className='animate-in slide-in-from-right fixed inset-0 top-[104px] z-40 overflow-y-auto overscroll-contain bg-kapwa-bg-surface duration-200 md:top-[120px] lg:hidden'>
          <div className='flex flex-col p-4 pb-20'>
            {mainNavigation.map(item => {
              const hasChildren = item.children && item.children.length > 0;
              const isSubOpen = activeMobileSubmenu === item.label;

              return (
                <div
                  key={item.label}
                  className='border-b border-kapwa-border-weak last:border-0'
                >
                  <div className='flex items-center'>
                    <Link
                      to={item.href}
                      onClick={closeMenu}
                      className={cn(
                        'flex-1 p-4 text-lg font-bold transition-colors',
                        isActiveRoute(item.href)
                          ? 'text-kapwa-text-brand'
                          : 'text-kapwa-text-strong'
                      )}
                    >
                      {t(`navbar.${item.label.toLowerCase()}`)}
                    </Link>
                    {hasChildren && (
                      <Button
                        onClick={e => {
                          e.preventDefault();
                          setActiveMobileSubmenu(isSubOpen ? null : item.label);
                        }}
                        variant='ghost'
                        className='p-4 text-kapwa-text-disabled'
                      >
                        <ChevronDownIcon
                          className={cn(
                            'h-6 w-6 transition-transform',
                            isSubOpen && 'rotate-180'
                          )}
                        />
                      </Button>
                    )}
                  </div>

                  {/* Mobile Submenu Items */}
                  {hasChildren && isSubOpen && (
                    <div className='overflow-hidden mx-2 mb-2 rounded-2xl animate-in slide-in-from-top-2 bg-kapwa-bg-surface-raised'>
                      {item.children?.map(child => (
                        <Link
                          key={child.label}
                          to={child.href}
                          onClick={closeMenu}
                          className='block p-4 text-sm font-bold border-b border-kapwa-bg-surface text-kapwa-text-strong last:border-0'
                        >
                          {child.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}

            {/* Mobile-only additional links */}
            <div className='pt-4 mt-4 space-y-1 border-t border-kapwa-border-weak'>
              <Link
                to='/join-us'
                onClick={closeMenu}
                className='block p-4 text-xs font-black tracking-widest uppercase text-kapwa-text-brand'
              >
                🚀 {t('navbar.joinMovement')}
              </Link>
              <Link
                to='/about'
                onClick={closeMenu}
                className='block p-4 text-xs font-bold tracking-widest uppercase text-kapwa-text-support'
              >
                {t('navbar.aboutPortal', { name: config.portal.name })}
              </Link>
              <Link
                to='/contact'
                onClick={closeMenu}
                className='block p-4 text-xs font-bold tracking-widest uppercase text-kapwa-text-support'
              >
                {t('navbar.contactUs')}
              </Link>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};
