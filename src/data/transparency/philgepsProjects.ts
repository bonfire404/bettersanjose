import type { PhilgepsDoc } from '@/lib/meilisearch';

import snapshot from './philgeps-san-jose.json';

interface PhilgepsSnapshot {
  updatedAt: string;
  source: string;
  count: number;
  totalAmount: number;
  items: PhilgepsDoc[];
}

const typedSnapshot = snapshot as PhilgepsSnapshot;

export const PHILGEPS_UPDATED_AT = typedSnapshot.updatedAt;
export const PHILGEPS_TOTAL_AMOUNT = typedSnapshot.totalAmount;
export const PHILGEPS_CONTRACTS: PhilgepsDoc[] = typedSnapshot.items;
