import { describe, expect, it } from '@jest/globals';
import { ownershipVerificationPointKeys } from '@/features/ownership/constants/ownership-verification.constants';
import { verifyResponse } from './verification-fixtures';

describe('ownershipVerificationPointKeys', () => {
  it('lists the seven checks from existence to proofs', () => {
    expect(ownershipVerificationPointKeys).toEqual([
      'userExists',
      'ownershipExists',
      'signatureExists',
      'visualisationExists',
      'ownershipProofVerified',
      'signatureProofVerified',
      'visualisationVerified',
    ]);
  });

  it('covers every point of a verification result', () => {
    expect([...ownershipVerificationPointKeys].sort()).toEqual(
      Object.keys(verifyResponse(100).data).sort(),
    );
  });
});
