import { describe, expect, it } from 'vitest';
import fs from 'fs';
import path from 'path';

import lguConfig from '../../../config/lgu.config.json';
import barangays from '../directory/barangays.json';
import departments from '../directory/departments.json';
import executive from '../directory/executive.json';
import population from '../statistics/population.json';
import ari from '../statistics/ari.json';
import sre from '../transparency/sre.json';

const rootDir = path.resolve(__dirname, '../../..');

describe('San Jose de Buenavista data integrity', () => {
  it('configures San Jose de Buenavista, Antique (Region VI)', () => {
    expect(lguConfig.lgu.name).toBe('San Jose');
    expect(lguConfig.lgu.fullName).toBe('Municipality of San Jose de Buenavista');
    expect(lguConfig.lgu.province).toBe('Antique');
    expect(lguConfig.lgu.region).toBe('Region VI');
    expect(lguConfig.location.coordinates.lat).toBeCloseTo(10.74679, 4);
    expect(lguConfig.location.coordinates.lon).toBeCloseTo(121.94148, 4);
  });

  it('contains all 28 unique barangays', () => {
    expect(barangays).toHaveLength(28);
    const slugs = new Set(barangays.map(b => b.slug));
    expect(slugs.size).toBe(28);
    for (const brgy of barangays) {
      expect(brgy.address).toContain('San Jose de Buenavista, Antique');
    }
  });

  it('contains valid municipal departments and executive leaders', () => {
    expect(departments.length).toBeGreaterThanOrEqual(14);
    const deptSlugs = new Set(departments.map(d => d.slug));
    expect(deptSlugs.size).toBe(departments.length);
    for (const dept of departments) {
      expect(dept.address).toContain('San Jose de Buenavista, Antique');
    }
    expect(executive.some(e => e.role === 'Mayor' && e.name.includes('Untaran'))).toBe(true);
    expect(executive.some(e => e.role === 'Vice Mayor' && e.name.includes('Banusing'))).toBe(true);
  });

  it('uses Region VI and PSA 2024 census population (69,522)', () => {
    expect(population.meta.location.region).toBe('Region VI');
    expect(population.meta.location.province).toBe('Antique');
    const census2024 = population.municipality.history.find(h => h.year === 2024);
    expect(census2024?.population).toBe(69522);
  });

  it('does not contain legacy Region IV-A labels in SRE or ARI data', () => {
    const ariEntries = Array.isArray(ari) ? ari : [ari];
    for (const entry of ariEntries) {
      expect(JSON.stringify(entry)).not.toContain('Region IV-A');
    }
    for (const entry of sre) {
      expect(entry.location_info.region).toBe('Region VI');
      expect(entry.location_info.province).toBe('Antique');
    }
  });

  it('ships valid en, fil, and krj common locale files with required keys', () => {
    const locales = ['en', 'fil', 'krj'];
    for (const lng of locales) {
      const content = JSON.parse(
        fs.readFileSync(path.join(rootDir, `public/locales/${lng}/common.json`), 'utf8')
      );
      expect(content.banner?.title).toBeTruthy();
      expect(content.hero?.title).toBeTruthy();
      expect(content.navbar?.services).toBeTruthy();
      expect(content.services?.governmentServices).toBeTruthy();
      expect(content.government?.title).toBeTruthy();
      expect(content.footer?.copyright).toContain('BetterSJ');
    }
  });

  it('points robots.txt and sitemap.xml to configured portal baseUrl without legacy hosts', () => {
    const baseUrl = lguConfig.portal.baseUrl.replace(/\/$/, '');
    const robots = fs.readFileSync(path.join(rootDir, 'public/robots.txt'), 'utf8');
    const sitemap = fs.readFileSync(path.join(rootDir, 'public/sitemap.xml'), 'utf8');
    expect(robots).toContain(`${baseUrl}/sitemap.xml`);
    expect(robots).not.toContain('bettergov.ph');
    expect(sitemap).toContain(`${baseUrl}/`);
    expect(sitemap).not.toContain('bettergov.ph');
    expect(sitemap).not.toContain('betterlb');
  });

  it('contains no legacy Better LB / Los Baños leaks in UI source files', () => {
    const uiDirs = ['src/components', 'src/pages', 'src/lib'];
    const forbidden = [
      /better\s*lb/i,
      /betterlb/i,
      /los\s*ba[nñ]os/i,
      /los%20ba/i,
      /\bmayondon\b/i,
      /\bbatong\s*malake\b/i,
      /\blaguna\b/i,
      /\bcalabarzon\b/i,
      /\buplb\b/i,
    ];

    const violations: string[] = [];
    const walk = (dir: string) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          walk(full);
        } else if (
          /\.(ts|tsx)$/.test(entry.name) &&
          entry.name !== 'regionMapping.ts'
        ) {
          const text = fs.readFileSync(full, 'utf8');
          for (const pattern of forbidden) {
            if (pattern.test(text)) {
              violations.push(`${path.relative(rootDir, full)} matches ${pattern}`);
            }
          }
        }
      }
    };

    for (const d of uiDirs) {
      walk(path.join(rootDir, d));
    }

    expect(violations).toEqual([]);
  });
});
