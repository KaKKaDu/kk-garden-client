import type { OwnershipVerificationStatus } from '@kk-garden/shared/types';
import type { OwnershipVerificationPointKey } from '@/features/ownership/constants/ownership-verification.constants';
import type { StaticTexts } from '@/types/static-texts.types';

export const verificationCheckItemTexts = {
  serverDetailLabel: 'Server detail',
  statusLabels: {
    success: 'Passed',
    failed: 'Failed',
    blocked: 'Blocked',
  } satisfies Record<OwnershipVerificationStatus, string>,
} as const satisfies StaticTexts;

export const verificationCheckDescriptions: Record<OwnershipVerificationPointKey, string> = {
  userExists: 'Confirms that the account being checked still exists on the server.',
  ownershipExists:
    'Confirms that the account has an ownership record linking it to an assigned garden.',
  signatureExists: 'Confirms that the ownership record points to a stored garden signature.',
  visualisationExists: 'Confirms that the signature points to a stored garden visualisation.',
  ownershipProofVerified:
    'Checks that the cryptographic proof attached to the ownership record is valid.',
  signatureProofVerified:
    'Checks that the cryptographic proof attached to the garden signature is valid.',
  visualisationVerified: 'Checks that the garden visualisation data matches its stored identity.',
};
