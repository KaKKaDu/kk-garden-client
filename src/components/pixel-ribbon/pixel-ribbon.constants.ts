import type { PixelRibbonRect } from './pixel-ribbon.types';

export const pixelRibbonTones = ['deep', 'dark', 'base', 'light', 'pale'] as const;

export const pixelRibbonPixelSize: number = 2;
export const pixelRibbonTileWidth: number = 8;
export const pixelRibbonTileHeight: number = 6;
export const pixelRibbonTileTransform: string = `scale(${pixelRibbonPixelSize})`;

export const pixelRibbonTileRects: readonly PixelRibbonRect[] = [
  { x: 0, y: 0, width: 8, tone: 'deep' },
  { x: 0, y: 1, width: 3, tone: 'base' },
  { x: 3, y: 1, width: 3, tone: 'light' },
  { x: 6, y: 1, width: 2, tone: 'base' },
  { x: 0, y: 2, width: 2, tone: 'base' },
  { x: 2, y: 2, width: 1, tone: 'light' },
  { x: 3, y: 2, width: 1, tone: 'pale' },
  { x: 4, y: 2, width: 1, tone: 'light' },
  { x: 5, y: 2, width: 3, tone: 'base' },
  { x: 0, y: 3, width: 1, tone: 'base' },
  { x: 1, y: 3, width: 1, tone: 'light' },
  { x: 2, y: 3, width: 1, tone: 'pale' },
  { x: 3, y: 3, width: 1, tone: 'light' },
  { x: 4, y: 3, width: 4, tone: 'base' },
  { x: 0, y: 4, width: 3, tone: 'light' },
  { x: 3, y: 4, width: 5, tone: 'base' },
  { x: 0, y: 5, width: 8, tone: 'deep' },
];
