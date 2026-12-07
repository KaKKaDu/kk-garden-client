import type { StaticTexts } from '@/types/static-texts.types';

export const verificationHeaderTexts = {
  certificateLabel: 'Integrity certificate',
  integrityProvenFor: 'The integrity proven for',
  integrityCheckingFor: 'Checking the integrity for',
  integrityNotCheckedFor: 'The integrity could not be checked for',
  integrityNotFullyProvenFor: 'The integrity is not fully proven for',
  profileCodeLabel: 'Profile code:',
  showBioFor: 'Show profile bio for',
  hideBioFor: 'Hide profile bio for',
} as const satisfies StaticTexts;
