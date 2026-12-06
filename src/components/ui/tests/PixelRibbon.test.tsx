/** @jest-environment jsdom */
import { describe, expect, it } from '@jest/globals';
import { render } from '@testing-library/react';
import { PixelRibbon } from '@/components/pixel-ribbon/PixelRibbon/PixelRibbon';
import { pixelRibbonTileRects } from '@/components/pixel-ribbon/PixelRibbon/pixel-ribbon.constants';

describe('PixelRibbon', () => {
  it('is hidden from screen readers and keyboard focus', () => {
    const { container } = render(<PixelRibbon />);
    const svg = container.querySelector('svg');

    expect(svg?.getAttribute('aria-hidden')).toBe('true');
    expect(svg?.getAttribute('focusable')).toBe('false');
  });

  it('builds a 16 by 12 pattern tile from the constants', () => {
    const { container } = render(<PixelRibbon />);
    const pattern = container.querySelector('pattern');

    expect(pattern?.getAttribute('width')).toBe('16');
    expect(pattern?.getAttribute('height')).toBe('12');
    expect(pattern?.querySelectorAll('rect')).toHaveLength(pixelRibbonTileRects.length);
  });

  it('colours each pixel row with the SVG theme variables', () => {
    const { container } = render(<PixelRibbon />);
    const first = container.querySelector('pattern rect');

    expect(first?.getAttribute('fill')).toBe('var(--svg-deep)');
    expect(first?.getAttribute('width')).toBe('8');
  });

  it('fills the whole area with its own pattern', () => {
    const { container } = render(<PixelRibbon />);
    const id = container.querySelector('pattern')?.getAttribute('id');
    const fill = container.querySelector('svg > rect');

    expect(fill?.getAttribute('fill')).toBe(`url(#${id})`);
    expect(fill?.getAttribute('width')).toBe('100%');
  });

  it('gives two ribbons different pattern ids', () => {
    const { container } = render(
      <>
        <PixelRibbon />
        <PixelRibbon />
      </>,
    );
    const ids = [...container.querySelectorAll('pattern')].map((pattern) => pattern.id);

    expect(new Set(ids).size).toBe(2);
  });
});
