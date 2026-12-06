import { PROFILE_LOOKUP_CODE_LENGTH } from '@kk-garden/shared/constants';
import type { StaticTexts } from '@/types/static-texts.types';

export const searchResultsTexts = {
  sectionLabel: 'Lookup results',
  searching: 'Searching profiles...',
  prompt: 'Enter a lookup code to find a person.',
  completeLookupCode: `Enter a valid ${PROFILE_LOOKUP_CODE_LENGTH}-character lookup code to search.`,
  theyCanAccessYourGarden: 'This person can access your garden.',
  theyCannotAccessYourGarden: 'This person cannot access your garden.',
  youCanAccessTheirGarden: "You can access this person's garden.",
  youCannotAccessTheirGarden: "You cannot access this person's garden.",
  youBadge: 'You',
} as const satisfies StaticTexts;
