import type { OwnershipVerificationResult } from '@kk-garden/shared/schemas';

export const ownershipVerificationPointKeys = [
  'userExists',
  'ownershipExists',
  'signatureExists',
  'visualisationExists',
  'ownershipProofVerified',
  'signatureProofVerified',
  'visualisationVerified',
] as const satisfies readonly (keyof OwnershipVerificationResult)[];

export type OwnershipVerificationPointKey = (typeof ownershipVerificationPointKeys)[number];
