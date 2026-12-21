import type { DPWHProject } from '@/lib/meilisearch';

import rawProjects from './dpwh-projects-2026-12-20.json';

interface RawDpwhProject {
  contractId: string;
  description: string;
  category: string;
  contractor: string;
  region: string;
  province: string;
  budget: number;
  amountPaid: number;
  year: string | number;
  progress: number;
  status: string;
  startDate?: string | null;
  completionDate?: string | null;
}

export const DPWH_SNAPSHOT_DATE = '2026-12-20';

export const DPWH_PROJECTS: DPWHProject[] = (rawProjects as RawDpwhProject[])
  .map(item => ({
    contractId: item.contractId,
    description: item.description,
    category: item.category || 'Infrastructure',
    programName: item.category || 'DPWH Infrastructure',
    status: item.status || 'Unknown',
    infraType: item.category || 'Infrastructure',
    sourceOfFunds: 'DPWH GAA',
    budget: Number(item.budget) || 0,
    amountPaid: Number(item.amountPaid) || 0,
    progress: Number(item.progress) || 0,
    location: {
      region: item.region || 'Region VI',
      province: item.province || 'Antique DEO',
      municipality: 'San Jose de Buenavista',
      infraType: item.category || 'Infrastructure',
      coordinates: {
        latitude: 0,
        longitude: 0,
        verified: false,
      },
    },
    infraYear: item.year ?? '',
    startDate: item.startDate ?? undefined,
    completionDate: item.completionDate ?? undefined,
    contractor: item.contractor || 'N/A',
  }))
  .sort((a, b) => {
    const yearDiff = Number(b.infraYear || 0) - Number(a.infraYear || 0);
    if (yearDiff !== 0) return yearDiff;
    return b.budget - a.budget;
  });

const PROJECT_BY_ID = new Map(
  DPWH_PROJECTS.map(project => [project.contractId.toLowerCase(), project])
);

export function findDpwhProjectById(
  contractId: string
): DPWHProject | undefined {
  return PROJECT_BY_ID.get(contractId.trim().toLowerCase());
}
