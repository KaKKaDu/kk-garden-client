import type { StaticTexts } from '@/types/static-texts.types';

export const headerTexts = {
  navigationLabel: 'Header navigation',
  closeMenu: 'Close menu',
  openApprovals: 'Garden access and approvals',
  openPresent: 'Send a garden gift',
  openVerification: 'Garden integrity verification',
} as const satisfies StaticTexts;
