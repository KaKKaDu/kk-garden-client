export type PixelRibbonTone = 'deep' | 'dark' | 'base' | 'light' | 'pale';

export type PixelRibbonRect = {
  x: number;
  y: number;
  width: number;
  tone: PixelRibbonTone;
};
