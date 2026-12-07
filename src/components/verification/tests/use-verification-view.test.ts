/** @jest-environment jsdom */
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { renderHook } from '@testing-library/react';
import type { VerifyRootResponse } from '@kk-garden/shared/schemas';
import { verifyResponse } from './verification-fixtures';

type VerificationState = {
  canRunCheck: boolean;
  error: string | null;
  isAuthPending: boolean;
  isChecking: boolean;
  response: VerifyRootResponse | null;
  runCheck: () => Promise<void>;
};
let state: VerificationState;
jest.unstable_mockModule(
  '@/components/verification/VerificationView/use-ownership-verification/use-ownership-verification',
  () => ({ useOwnershipVerification: () => state }),
);

const { useVerificationView } =
  await import('@/components/verification/VerificationView/use-verification-view/use-verification-view');

const view = () => renderHook(() => useVerificationView()).result.current;

describe('useVerificationView', () => {
  beforeEach(() => {
    state = {
      canRunCheck: true,
      error: null,
      isAuthPending: false,
      isChecking: false,
      response: null,
      runCheck: jest.fn(async () => undefined),
    };
  });

  it('has no result, no checks and a "Check" button at first', () => {
    expect(view()).toMatchObject({
      hasResponse: false,
      hasGarden: false,
      headerState: 'checking',
      isWarning: false,
      percentage: null,
      progressWidth: '0%',
      checks: [],
      runButtonText: 'Check',
      isRunCheckDisabled: false,
    });
  });

  it('turns a full score into a passed view with labelled checks in order', () => {
    state.response = verifyResponse(100);

    const result = view();

    expect(result).toMatchObject({
      hasResponse: true,
      hasGarden: true,
      headerState: 'proven',
      isWarning: false,
      progressWidth: '100%',
    });
    expect(result.checks.map((check) => check.label)).toEqual([
      'Account record',
      'Garden ownership',
      'Garden signature',
      'Garden visualisation',
      'Ownership proof',
      'Signature proof',
      'Garden data integrity',
    ]);
    expect(result.runButtonText).toBe('Check again');
  });

  it('warns below 100 and knows when there is no garden', () => {
    state.response = verifyResponse(14, { ownershipExists: 'failed', signatureExists: 'blocked' });

    expect(view()).toMatchObject({
      headerState: 'warning',
      isWarning: true,
      hasGarden: false,
      percentage: 14,
    });
  });

  it('blocks the button while checking or without an account', () => {
    state.isChecking = true;
    expect(view()).toMatchObject({ isRunCheckDisabled: true, runButtonText: 'Checking...' });

    state = { ...state, isChecking: false, canRunCheck: false };
    expect(view().isRunCheckDisabled).toBe(true);
  });

  it('offers "Check again" after an error and marks the certificate as not checked', () => {
    state.error = 'Server down';

    expect(view()).toMatchObject({
      headerState: 'unverified',
      runButtonText: 'Check again',
      isWarning: false,
      hasResponse: false,
    });
  });

  it('runs the check from onRunCheck', () => {
    view().onRunCheck();

    expect(state.runCheck).toHaveBeenCalledTimes(1);
  });
});
