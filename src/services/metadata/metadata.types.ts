import type { SuccessDataAny } from '@kk-garden/shared/errors';
import type { Nullable } from '@kk-garden/shared/types';
import type { metadataTexts } from '@/metadata-texts';

export type MetadataPageSlug = keyof typeof metadataTexts.pages;

export type MetadataPageTexts = (typeof metadataTexts.pages)[MetadataPageSlug];

export type MetadataNameData = {
  name: Nullable<string>;
};

export type MetadataNameResult = SuccessDataAny<MetadataNameData>;

export type MetadataContent = {
  title: string;
  description: string;
  path: string;
};
