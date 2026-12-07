import { AppError } from '@kk-garden/shared/errors';
import type { VerifyRootResponse } from '@kk-garden/shared/schemas';

type Data = VerifyRootResponse['data'];
type Status = Data['userExists']['status'];

export const verifyResponse = (
  percentage: number,
  overrides: Partial<Record<keyof Data, Status>> = {},
): VerifyRootResponse => {
  const point = (key: keyof Data) => ({ status: overrides[key] ?? ('success' as Status) });
  return {
    success: percentage === 100,
    percentage,
    data: {
      userExists: point('userExists'),
      ownershipExists: point('ownershipExists'),
      signatureExists: point('signatureExists'),
      visualisationExists: point('visualisationExists'),
      ownershipProofVerified: point('ownershipProofVerified'),
      signatureProofVerified: point('signatureProofVerified'),
      visualisationVerified: point('visualisationVerified'),
    },
  };
};

export const ok = <Value extends object>(data: Value) => ({ success: true as const, data });
export const fail = (message: string, status = 500) => ({
  success: false as const,
  errors: [new AppError({ status, message })],
});
