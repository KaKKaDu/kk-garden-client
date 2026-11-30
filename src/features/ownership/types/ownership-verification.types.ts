import type { VerifyRootResponse } from '@kk-garden/shared/schemas';

export type UseOwnershipVerificationResult = {
  canRunCheck: boolean;
  error: string | null;
  isAuthPending: boolean;
  isChecking: boolean;
  response: VerifyRootResponse | null;
  runCheck: () => Promise<void>;
};
