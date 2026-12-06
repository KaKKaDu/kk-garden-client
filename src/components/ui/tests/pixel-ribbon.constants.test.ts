import { describe, expect, it } from '@jest/globals';
import {
  pixelRibbonPixelSize,
  pixelRibbonTileHeight,
  pixelRibbonTileRects,
  pixelRibbonTileTransform,
  pixelRibbonTileWidth,
  pixelRibbonTones,
} from '@/components/pixel-ribbon/PixelRibbon/pixel-ribbon.constants';

const rows = (): number[][] =>
  Array.from({ length: pixelRibbonTileHeight }, (_, y) =>
    pixelRibbonTileRects.filter((rect) => rect.y === y).map((rect) => rect.width),
  );

describe('pixel ribbon constants', () => {
  it('fills every row of the tile exactly once', () => {
    for (const widths of rows()) {
      expect(widths.reduce((sum, width) => sum + width, 0)).toBe(pixelRibbonTileWidth);
    }
  });

  it('lets no rectangle overlap the next one in its row', () => {
    for (let y = 0; y < pixelRibbonTileHeight; y++) {
      const row = pixelRibbonTileRects.filter((rect) => rect.y === y);
      row.forEach((rect, index) => {
        expect(rect.x).toBe(index === 0 ? 0 : row[index - 1].x + row[index - 1].width);
      });
    }
  });

  it('draws the top and bottom rows in the deep tone', () => {
    expect(pixelRibbonTileRects[0]).toEqual({ x: 0, y: 0, width: 8, tone: 'deep' });
    expect(pixelRibbonTileRects.at(-1)).toEqual({ x: 0, y: 5, width: 8, tone: 'deep' });
  });

  it('uses only known tones', () => {
    for (const rect of pixelRibbonTileRects) {
      expect(pixelRibbonTones).toContain(rect.tone);
    }
  });

  it('scales the tile by the pixel size', () => {
    expect(pixelRibbonTileTransform).toBe(`scale(${pixelRibbonPixelSize})`);
  });
});
