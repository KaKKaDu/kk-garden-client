import type { aboutViewTexts } from '@/components/about/AboutView/texts';

export type AboutFeatureKey = keyof typeof aboutViewTexts.features;

export type AboutFeature = {
  title: string;
  description: string;
};
