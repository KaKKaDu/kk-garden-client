import { PROFILE_LOOKUP_CODE_LENGTH } from '@kk-garden/shared/constants';
import type { StaticTexts } from '@/types/static-texts.types';

export const searchBarTexts = {
  sectionLabel: 'Search profiles by lookup code',
  label: 'Lookup code',
  placeholder: `Enter a ${PROFILE_LOOKUP_CODE_LENGTH}-character code`,
  help: 'Search updates automatically when the code is complete.',
} as const satisfies StaticTexts;
