import { useEffect, useState } from 'react';

import { useLocation } from 'react-router-dom';

import { Helmet } from 'react-helmet-async';

import { config } from '@/lib/lguConfig';
import {
  formatStandardDescription,
  formatStandardTitle,
} from '@/lib/seoTemplates';

import routeMeta from '@/data/seo-metadata.json';

export interface SEOProps {
  title?: string;
  description?: string;
  canonical?: string;
  ogImage?: string;
  ogType?: 'website' | 'article';
  noIndex?: boolean;
  keywords?: string[];
  jsonLd?: object;
  breadcrumbs?: Array<{
    name: string;
    url: string;
  }>;
}

const DEFAULT_KEYWORDS = [
  'San Jose de Buenavista',
  'Antique',
  'BetterSJ',
  'municipal services',
  "Citizen's Charter",
  'LGU directory',
  'Sangguniang Bayan',
  'barangays',
  'transparency',
  'Western Visayas',
];

export function SEO({
  title,
  description,
  canonical,
  ogImage = '/logos/png/BetterSJ_logo_dark.png',
  ogType = 'website',
  noIndex = false,
  keywords = DEFAULT_KEYWORDS,
  jsonLd,
  breadcrumbs,
}: SEOProps) {
  const location = useLocation();
  const [, forceUpdate] = useState({});

  const routeMetaMap = routeMeta as Record<string, unknown>;

  const normalizeQuery = (search: string): string | null => {
    if (!search || search === '?') return null;

    const params = Array.from(new URLSearchParams(search).entries())
      .map(([key, value]) => `${key}=${value}`)
      .sort();

    return params.length > 0 ? params.join('&') : null;
  };

  const readMeta = (
    source: unknown
  ): { title?: string; description?: string; subject?: string } => {
    if (!source || typeof source !== 'object' || Array.isArray(source)) {
      return {};
    }

    const data = source as Record<string, unknown>;

    return {
      title: typeof data.title === 'string' ? data.title : undefined,
      description:
        typeof data.description === 'string' ? data.description : undefined,
      subject: typeof data.subject === 'string' ? data.subject : undefined,
    };
  };

  const normalizedQuery = normalizeQuery(location.search);
  const routeEntry = routeMetaMap[location.pathname] ?? null;

  const baseMeta = readMeta(routeEntry);
  let routeTitle = baseMeta.title;
  let routeDescription = baseMeta.description;
  let routeSubject = baseMeta.subject;

  if (
    routeEntry &&
    typeof routeEntry === 'object' &&
    !Array.isArray(routeEntry)
  ) {
    const entryObj = routeEntry as Record<string, unknown>;

    const queryMeta =
      normalizedQuery && entryObj[normalizedQuery]
        ? readMeta(entryObj[normalizedQuery])
        : {};
    const defaultMeta = readMeta(entryObj['_default']);

    if (queryMeta.title !== undefined) {
      routeTitle = queryMeta.title;
    } else if (routeTitle === undefined && defaultMeta.title !== undefined) {
      routeTitle = defaultMeta.title;
    }
    if (queryMeta.subject !== undefined) {
      routeSubject = queryMeta.subject;
    }

    if (queryMeta.description !== undefined) {
      routeDescription = queryMeta.description;
    } else if (
      routeDescription === undefined &&
      defaultMeta.description !== undefined
    ) {
      routeDescription = defaultMeta.description;
    }
    if (routeSubject === undefined && defaultMeta.subject !== undefined) {
      routeSubject = defaultMeta.subject;
    }
  }

  if (routeTitle === undefined && routeSubject) {
    routeTitle = formatStandardTitle(routeSubject);
  }
  if (routeDescription === undefined && routeSubject) {
    routeDescription = formatStandardDescription(routeSubject);
  }

  const defaultTitle = `${config.portal.name} | ${config.lgu.fullName}, ${config.lgu.province}`;
  const defaultDescription = `${config.portal.description} Access municipal services, government directories, barangay profiles, statistics, transparency reports, and local news.`;
  const defaultCanonical = canonical || location.pathname + location.search;

  useEffect(() => {
    forceUpdate({});
  }, [location.pathname, location.search]);

  const finalTitle = title || routeTitle || defaultTitle;
  const finalDescription =
    description || routeDescription || defaultDescription;

  const siteTitle = config.portal.name;
  const fullTitle = title ? `${title} | ${siteTitle}` : finalTitle;
  const baseUrl = config.portal.baseUrl.replace(/\/$/, '');
  const fullCanonical = defaultCanonical
    ? defaultCanonical.startsWith('http')
      ? defaultCanonical
      : `${baseUrl}${defaultCanonical}`
    : undefined;
  const fullOgImage = ogImage.startsWith('http')
    ? ogImage
    : `${baseUrl}${ogImage}`;

  const defaultJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        name: config.portal.name,
        url: baseUrl,
        description: config.portal.description,
        potentialAction: {
          '@type': 'SearchAction',
          target: `${baseUrl}/search?q={search_term_string}`,
          'query-input': 'required name=search_term_string',
        },
      },
      {
        '@type': 'GovernmentOrganization',
        name: config.lgu.fullName,
        url: config.lgu.officialWebsite,
        areaServed: {
          '@type': 'AdministrativeArea',
          name: `${config.lgu.fullName}, ${config.lgu.province}, ${config.lgu.region}, Philippines`,
        },
        address: {
          '@type': 'PostalAddress',
          addressLocality: 'San Jose de Buenavista',
          addressRegion: config.lgu.province,
          addressCountry: 'PH',
        },
        geo: {
          '@type': 'GeoCoordinates',
          latitude: config.location.coordinates.lat,
          longitude: config.location.coordinates.lon,
        },
      },
    ],
  };

  const breadcrumbJsonLd = breadcrumbs
    ? {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: breadcrumbs.map((breadcrumb, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: breadcrumb.name,
          item: breadcrumb.url.startsWith('http')
            ? breadcrumb.url
            : `${baseUrl}${breadcrumb.url}`,
        })),
      }
    : null;

  const isAdminPath = location.pathname.startsWith('/admin');
  const shouldNoIndex = noIndex || isAdminPath;

  return (
    <Helmet key={`${location.pathname}${location.search}`}>
      {/* Basic Meta Tags */}
      <title>{fullTitle}</title>
      <meta name='description' content={finalDescription} />
      {keywords.length > 0 && (
        <meta name='keywords' content={keywords.join(', ')} />
      )}
      <meta name='theme-color' content={config.portal.brandColor} />

      {/* Canonical URL */}
      {fullCanonical && <link rel='canonical' href={fullCanonical} />}

      {/* Robots */}
      <meta
        name='robots'
        content={
          shouldNoIndex
            ? 'noindex, nofollow'
            : 'index, follow, max-image-preview:large, max-snippet:-1'
        }
      />

      {/* Open Graph */}
      <meta property='og:title' content={fullTitle} />
      <meta property='og:description' content={finalDescription} />
      <meta property='og:type' content={ogType} />
      <meta property='og:locale' content='en_PH' />
      <meta property='og:image' content={fullOgImage} />
      <meta property='og:site_name' content={siteTitle} />
      {fullCanonical && <meta property='og:url' content={fullCanonical} />}

      {/* Twitter Card */}
      <meta name='twitter:card' content='summary_large_image' />
      <meta name='twitter:title' content={fullTitle} />
      <meta name='twitter:description' content={finalDescription} />
      <meta name='twitter:image' content={fullOgImage} />

      {/* Geographic & Civic Meta Tags */}
      <meta name='geo.country' content='PH' />
      <meta name='geo.region' content='PH-ANT' />
      <meta
        name='geo.placename'
        content='San Jose de Buenavista, Antique'
      />
      <meta
        name='geo.position'
        content={`${config.location.coordinates.lat};${config.location.coordinates.lon}`}
      />
      <meta
        name='ICBM'
        content={`${config.location.coordinates.lat}, ${config.location.coordinates.lon}`}
      />
      <meta name='DC.language' content='en' />
      <meta name='DC.creator' content={config.portal.name} />
      <meta name='DC.publisher' content={config.portal.name} />

      {/* Structured Data */}
      <script type='application/ld+json'>
        {JSON.stringify(jsonLd || defaultJsonLd)}
      </script>

      {/* Breadcrumb Structured Data */}
      {breadcrumbJsonLd && (
        <script type='application/ld+json'>
          {JSON.stringify(breadcrumbJsonLd)}
        </script>
      )}
    </Helmet>
  );
}
