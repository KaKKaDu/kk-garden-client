import { AppError } from '@kk-garden/shared/errors';
import type { GardenViewResponse } from '@kk-garden/shared/schemas';

export const sharedGarden = (ownerHex = '#aa3366'): GardenViewResponse =>
  ({
    profile: { displayName: 'Ivy Owner', accent: { effectiveHex: ownerHex } },
    constants: { gridConstants: { size: 8, columns: 10, rows: 10 } },
    garden: { data: { visualisationId: 'garden-1' } },
  }) as unknown as GardenViewResponse;

export const ok = <Data extends object>(data: Data) => ({ success: true as const, data });
export const fail = (message: string, status = 500) => ({
  success: false as const,
  errors: [new AppError({ status, message })],
});
