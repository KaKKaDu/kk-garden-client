import type { pixelRibbonTones } from './pixel-ribbon.constants';

export type PixelRibbonTone = (typeof pixelRibbonTones)[number];

export type PixelRibbonRect = {
  x: number;
  y: number;
  width: number;
  tone: PixelRibbonTone;
};
