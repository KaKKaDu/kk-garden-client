import type { StaticTexts } from '@/types/static-texts.types';

export const assignedGardenVisualisationPanelTexts = {
  expandVisualisation: 'View garden full screen',
  expandedVisualisationTitle: 'Your garden, expanded',
  closeExpandedVisualisation: 'Close full-screen garden view',
  loadingExpandedVisualisation: 'Preparing your garden...',
} as const satisfies StaticTexts;
