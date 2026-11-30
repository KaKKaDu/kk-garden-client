import type { OwnershipVerificationPoint } from '@kk-garden/shared/schemas';
import type { OwnershipVerificationPointKey } from '@/features/ownership/constants/ownership-verification.constants';

export type VerificationCheckViewModel = {
  key: OwnershipVerificationPointKey;
  label: string;
  point: OwnershipVerificationPoint;
};
