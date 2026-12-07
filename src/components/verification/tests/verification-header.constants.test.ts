import { describe, expect, it } from '@jest/globals';
import { verificationHeaderStates } from '@/components/verification/VerificationHeader/verification-header.constants';

describe('verificationHeaderStates', () => {
  it('lists the four certificate states', () => {
    expect(verificationHeaderStates).toEqual(['checking', 'unverified', 'warning', 'proven']);
  });
});
