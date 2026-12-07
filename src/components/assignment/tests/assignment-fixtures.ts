import { AppError } from '@kk-garden/shared/errors';
import type { GenerateRootResponse } from '@kk-garden/shared/schemas';

export type Generation = GenerateRootResponse['generations'][number];

export const constants = {
  gridConstants: { size: 8, columns: 10, rows: 10 },
  largeGridConstants: { size: 16, columns: 5, rows: 5 },
};

export const generation = (visualisationId: string): Generation =>
  ({ visualisationId }) as unknown as Generation;

export const batch = (
  ids: string[],
  pendingId: string | undefined = 'pending-1',
): GenerateRootResponse => ({
  constants,
  generations: ids.map(generation),
  pendingId,
});

export const ok = <Data extends object>(data: Data) => ({ success: true as const, data });
export const fail = (message: string, status = 500) => ({
  success: false as const,
  errors: [new AppError({ status, message })],
});
