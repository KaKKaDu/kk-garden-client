import type { OwnershipVerificationPointKey } from '@/features/ownership/constants/ownership-verification.constants';
import type { StaticTexts } from '@/types/static-texts.types';

export const verificationCheckListTexts = {
  sectionLabel: 'Verification details',
  title: 'Verification details',
} as const satisfies StaticTexts;

export const verificationCheckLabels: Record<OwnershipVerificationPointKey, string> = {
  userExists: 'Account record',
  ownershipExists: 'Garden ownership',
  signatureExists: 'Garden signature',
  visualisationExists: 'Garden visualisation',
  ownershipProofVerified: 'Ownership proof',
  signatureProofVerified: 'Signature proof',
  visualisationVerified: 'Garden data integrity',
};
