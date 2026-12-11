import { FC } from 'react';

import { Link } from 'react-router-dom';

import {
  SiDiscord,
  SiFacebook,
  SiGithub,
  SiInstagram,
  SiYoutube,
} from '@icons-pack/react-simple-icons';
import { useTranslation } from 'react-i18next';

import { config } from '@/lib/lguConfig';

import { footerNavigation } from '../../data/navigation';

export const Footer: FC = () => {
  const { t } = useTranslation('common');

  const getSocialIcon = (label: string) => {
    switch (label) {
      case 'Facebook':
        return <SiFacebook className='w-5 h-5' />;
      case 'Instagram':
        return <SiInstagram className='w-5 h-5' />;
      case 'YouTube':
        return <SiYoutube className='w-5 h-5' />;
      case 'Discord':
        return <SiDiscord className='w-5 h-5' />;
      case 'GitHub':
        return <SiGithub className='w-5 h-5' />;
      default:
        return null;
    }
  };

  return (
    <footer className='bg-kapwa-bg-surface-bold selection:bg-primary-500 text-kapwa-text-inverse selection:text-kapwa-text-inverse'>
      <div className='container mx-auto px-4 pt-12 pb-10 md:pt-16 md:pb-12'>
        <div className='grid grid-cols-1 gap-x-8 gap-y-10 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6'>
          {/* Brand Column */}
          <div className='col-span-1 space-y-5 sm:col-span-2 md:col-span-3 lg:col-span-2'>
            <div className='flex flex-col space-y-2'>
              <img
                src={config.portal.logoWhitePath}
                alt={config.portal.name}
                loading='lazy'
                decoding='async'
                className='h-10 w-auto max-w-[220px] object-contain object-left md:h-12'
              />
              <div className='text-[10px] font-bold tracking-widest text-kapwa-text-disabled uppercase'>
                {config.portal.footerTagline}
              </div>
            </div>
            <p className='max-w-sm text-sm leading-relaxed text-kapwa-text-disabled'>
              An open-source initiative providing transparent access to
              municipal services, local legislation, and public data for the
              people of {config.lgu.name}.
            </p>
            <div className='flex space-x-4'>
              {footerNavigation.socialLinks.map(link => (
                <Link
                  key={link.label}
                  to={link.href}
                  className='transition-colors text-kapwa-text-disabled hover:text-kapwa-text-inverse'
                  target='_blank'
                  rel='noopener noreferrer'
                >
                  {getSocialIcon(link.label)}
                </Link>
              ))}
            </div>
          </div>

          {/* Navigation Columns */}
          {footerNavigation.mainSections.map(section => (
            <div key={section.title} className='col-span-1'>
              <h3 className='mb-6 text-[10px] font-bold tracking-[0.2em] text-kapwa-text-disabled uppercase'>
                {section.title}
              </h3>
              <ul className='space-y-4'>
                {section.links.map(link => (
                  <li key={link.label}>
                    {link.href.startsWith('http') ? (
                      <a
                        href={link.href}
                        target='_blank'
                        rel='noreferrer'
                        className='flex items-center gap-1 text-sm text-kapwa-gray-300 transition-colors hover:text-white'
                      >
                        {link.label}
                      </a>
                    ) : (
                      <Link
                        to={link.href}
                        className='text-sm text-kapwa-gray-300 transition-colors hover:text-white'
                      >
                        {link.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom Bar */}
        <div className='mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/15 pt-8 text-center md:mt-16 md:flex-row md:text-left'>
          <p className='text-[10px] font-bold tracking-widest text-kapwa-text-disabled uppercase'>
            {t('footer.copyright')}
          </p>
          <div className='flex flex-wrap items-center justify-center gap-4 sm:gap-6'>
            <a
              href='https://bonfire.base69.studio'
              target='_blank'
              rel='noreferrer'
              className='text-[10px] font-bold tracking-widest text-kapwa-text-disabled uppercase hover:text-kapwa-text-inverse'
            >
              Built by Bonfire Base Studio
            </a>
            <a
              href='https://github.com/bonfire404/bettersanjose'
              target='_blank'
              rel='noreferrer'
              className='text-[10px] font-bold tracking-widest text-kapwa-text-disabled uppercase hover:text-kapwa-text-inverse'
            >
              GitHub
            </a>
            <Link
              to='/sitemap'
              className='text-[10px] font-bold tracking-widest text-kapwa-text-disabled uppercase hover:text-kapwa-text-inverse'
            >
              Sitemap
            </Link>
            {/* <Link to='/accessibility' className='text-[10px] font-bold text-kapwa-text-disabled hover:text-kapwa-text-inverse uppercase tracking-widest'>Accessibility</Link> */}
          </div>
        </div>
      </div>
    </footer>
  );
};
