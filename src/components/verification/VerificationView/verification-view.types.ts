import type { VerificationHeaderState } from '../VerificationHeader/verification-header.types';
import type { VerificationCheckViewModel } from '../VerificationCheckList/verification-check-list.types';

export type VerificationViewModel = {
  canRunCheck: boolean;
  checks: VerificationCheckViewModel[];
  error: string | null;
  hasGarden: boolean;
  hasResponse: boolean;
  headerState: VerificationHeaderState;
  isAuthPending: boolean;
  isChecking: boolean;
  isRunCheckDisabled: boolean;
  isWarning: boolean;
  onRunCheck: () => void;
  percentage: number | null;
  progressWidth: string;
  runButtonText: string;
};
