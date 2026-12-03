import type { StaticTexts } from '@/types/static-texts.types';

export const giftHistoryListTexts = {
  empty: 'Your hall is waiting for its first gift.',
  loadMore: 'Load more gifts',
  loadingMore: 'Loading more gifts...',
} as const satisfies StaticTexts;
