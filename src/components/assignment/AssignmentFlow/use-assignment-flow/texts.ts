import type { StaticTexts } from '@/types/static-texts.types';

export const assignmentFlowHookTexts = {
  generationError: 'Could not generate gardens. Please try again.',
  assignmentError: 'Could not assign this garden. Please try again.',
  missingPendingId: 'The generation request did not return a pending ID.',
  pendingIdMismatch: 'The new gardens did not match the current selection session.',
  invalidBatch: 'The generation request did not return three gardens.',
  selectionRequired: 'Select a garden before confirming assignment.',
} as const satisfies StaticTexts;
