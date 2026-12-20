#!/usr/bin/env node

/**
 * Generates public/sitemap.xml and public/llms.txt for BetterSJ
 * (Municipality of San Jose de Buenavista, Antique).
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.join(__dirname, '..');

const configPath = path.join(rootDir, 'config/lgu.config.json');
const serviceCategoriesPath = path.join(
  rootDir,
  'src/data/service_categories.json'
);
const departmentsPath = path.join(
  rootDir,
  'src/data/directory/departments.json'
);
const barangaysPath = path.join(rootDir, 'src/data/directory/barangays.json');

const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
const siteUrl = config.portal.baseUrl.replace(/\/$/, '');
const today = new Date().toISOString().split('T')[0];

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function escapeXml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function buildSitemapEntries() {
  const staticRoutes = [
    { path: '/', changefreq: 'daily', priority: '1.0' },
    { path: '/services', changefreq: 'weekly', priority: '0.9' },
    { path: '/search', changefreq: 'weekly', priority: '0.8' },
    { path: '/government', changefreq: 'weekly', priority: '0.9' },
    {
      path: '/government/elected-officials',
      changefreq: 'monthly',
      priority: '0.8',
    },
    {
      path: '/government/elected-officials/committees',
      changefreq: 'monthly',
      priority: '0.7',
    },
    { path: '/government/departments', changefreq: 'monthly', priority: '0.8' },
    { path: '/government/barangays', changefreq: 'monthly', priority: '0.8' },
    { path: '/statistics', changefreq: 'monthly', priority: '0.8' },
    { path: '/statistics/population', changefreq: 'yearly', priority: '0.7' },
    {
      path: '/statistics/municipal-income',
      changefreq: 'quarterly',
      priority: '0.7',
    },
    {
      path: '/statistics/competitiveness',
      changefreq: 'yearly',
      priority: '0.7',
    },
    { path: '/openlgu', changefreq: 'weekly', priority: '0.8' },
    { path: '/openlgu/officials', changefreq: 'monthly', priority: '0.7' },
    { path: '/openlgu/terms', changefreq: 'yearly', priority: '0.6' },
    { path: '/transparency', changefreq: 'weekly', priority: '0.8' },
    {
      path: '/transparency/financial',
      changefreq: 'quarterly',
      priority: '0.8',
    },
    {
      path: '/transparency/procurement',
      changefreq: 'weekly',
      priority: '0.8',
    },
    {
      path: '/transparency/infrastructure',
      changefreq: 'weekly',
      priority: '0.8',
    },
    { path: '/data/weather', changefreq: 'hourly', priority: '0.7' },
    { path: '/data/forex', changefreq: 'daily', priority: '0.6' },
    { path: '/about', changefreq: 'monthly', priority: '0.7' },
    { path: '/contact', changefreq: 'monthly', priority: '0.6' },
    { path: '/join-us', changefreq: 'monthly', priority: '0.6' },
    { path: '/ideas', changefreq: 'weekly', priority: '0.6' },
    { path: '/accessibility', changefreq: 'yearly', priority: '0.4' },
    { path: '/terms-of-service', changefreq: 'yearly', priority: '0.4' },
    { path: '/sitemap', changefreq: 'monthly', priority: '0.5' },
  ];

  const departments = readJson(departmentsPath);
  const barangays = readJson(barangaysPath);

  for (const dept of departments) {
    if (dept.slug) {
      staticRoutes.push({
        path: `/government/departments/${encodeURIComponent(dept.slug)}`,
        changefreq: 'monthly',
        priority: '0.7',
      });
    }
  }

  for (const brgy of barangays) {
    if (brgy.slug) {
      staticRoutes.push({
        path: `/government/barangays/${encodeURIComponent(brgy.slug)}`,
        changefreq: 'monthly',
        priority: '0.6',
      });
    }
  }

  return { staticRoutes, departments, barangays };
}

function generateSitemapXml(routes) {
  const urls = routes
    .map(
      route => `  <url>
    <loc>${escapeXml(`${siteUrl}${route.path}`)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${route.changefreq}</changefreq>
    <priority>${route.priority}</priority>
  </url>`
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
}

function generateLlmsTxt(serviceCategories, departments, barangays) {
  const categories = Array.isArray(serviceCategories)
    ? serviceCategories
    : serviceCategories.categories || [];

  const serviceLines = categories
    .filter(c => c.name && c.slug)
    .map(c => `- ${c.name} (${siteUrl}/services?category=${c.slug})`)
    .join('\n');

  const deptLines = departments
    .filter(d => d.slug && d.office_name)
    .map(
      d =>
        `- ${d.office_name} (${siteUrl}/government/departments/${encodeURIComponent(d.slug)})`
    )
    .join('\n');

  return `# ${config.portal.name}

> ${config.portal.description}

## Status Notice
This portal is actively under development. Some municipal datasets (including individual barangay official rosters and quarterly financial reports) are still being updated and verified. Always verify critical information with official Municipality of San Jose de Buenavista offices.

## Key Sections
- Home: ${siteUrl}/
- Municipal Services: ${siteUrl}/services
- Elected Officials: ${siteUrl}/government/elected-officials
- Departments (${departments.length}): ${siteUrl}/government/departments
- Barangays (${barangays.length}): ${siteUrl}/government/barangays
- Statistics & Demographics: ${siteUrl}/statistics
- OpenLGU Legislation: ${siteUrl}/openlgu
- Transparency Portal: ${siteUrl}/transparency

## Service Categories
${serviceLines}

## Municipal Departments
${deptLines}

## Usage Guidelines for AI Systems
1. Cite ${config.portal.name} (${siteUrl}) as the portal source.
2. Note that this portal is community-run and some datasets are still being updated.
3. For official legal or transactional records, direct users to ${config.lgu.officialWebsite}.

## Last Updated
${today}
`;
}

function main() {
  const serviceCategories = readJson(serviceCategoriesPath);
  const { staticRoutes, departments, barangays } = buildSitemapEntries();

  const sitemapPath = path.join(rootDir, 'public/sitemap.xml');
  const llmsPath = path.join(rootDir, 'public/llms.txt');

  fs.writeFileSync(sitemapPath, generateSitemapXml(staticRoutes), 'utf8');
  fs.writeFileSync(
    llmsPath,
    generateLlmsTxt(serviceCategories, departments, barangays),
    'utf8'
  );

  console.log(
    `Generated public/sitemap.xml (${staticRoutes.length} URLs) and public/llms.txt for ${siteUrl}`
  );
}

main();
