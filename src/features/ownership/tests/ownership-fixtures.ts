import { AppError } from '@kk-garden/shared/errors';
import type { GenerateRootResponse, VerifyRootResponse } from '@kk-garden/shared/schemas';

export const constants = {
  gridConstants: { size: 8, columns: 10, rows: 10 },
  largeGridConstants: { size: 16, columns: 5, rows: 5 },
};

export type Garden = GenerateRootResponse['generations'][number];
export const garden = (visualisationId = 'garden-1'): Garden =>
  ({ visualisationId }) as unknown as Garden;

export const gardenResponse = (gardens: Garden[]): GenerateRootResponse => ({
  constants,
  generations: gardens,
});

type Point = VerifyRootResponse['data']['ownershipExists'];
const point = (status: Point['status']): Point => ({ status });
export const verifyResponse = (ownership: Point['status']): VerifyRootResponse => ({
  success: ownership === 'success',
  percentage: ownership === 'success' ? 100 : 14,
  data: {
    userExists: point('success'),
    ownershipExists: point(ownership),
    signatureExists: point(ownership),
    visualisationExists: point(ownership),
    ownershipProofVerified: point(ownership),
    signatureProofVerified: point(ownership),
    visualisationVerified: point(ownership),
  },
});

export const ok = <Data extends object>(data: Data) => ({ success: true as const, data });
export const fail = (message: string, status = 500) => ({
  success: false as const,
  errors: [new AppError({ status, message })],
});

export const jsonResponse = (body: unknown, status = 200): Response =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
