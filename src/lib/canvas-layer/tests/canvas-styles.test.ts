import { describe, expect, it } from '@jest/globals';
import { gardenPluginCanvasStyles } from '@/lib/canvas-layer/garden-plugin/styles/canvas-styles';

const zIndexOf = (css: string, selector: string): number =>
  Number(new RegExp(`${selector} \\{\\s*z-index: (\\d+);`).exec(css)?.[1]);

describe('gardenPluginCanvasStyles', () => {
  it('scopes every rule to the seed', () => {
    const css = gardenPluginCanvasStyles(512, 42);

    expect(css).toContain('.garden-plugin-canvas-container-42 {');
    expect(css).toContain('.garden-plugin-canvas-42 {');
    expect(css).not.toMatch(/canvas-container \{/);
  });

  it('limits the container to the given size and keeps it square', () => {
    const css = gardenPluginCanvasStyles(320, 1);

    expect(css).toContain('max-width: 320px;');
    expect(css).toContain('aspect-ratio: 1/1;');
  });

  it('stacks the canvases on top of each other with crisp pixels', () => {
    const css = gardenPluginCanvasStyles(512, 1);

    expect(css).toContain('position: absolute;');
    expect(css).toContain('image-rendering: pixelated;');
  });

  it('draws tiles first, then small objects, then trees', () => {
    const css = gardenPluginCanvasStyles(512, 7);

    expect(zIndexOf(css, '#garden-plugin-tile-canvas-7')).toBe(1);
    expect(zIndexOf(css, '#garden-plugin-small-object-canvas-7')).toBe(2);
    expect(zIndexOf(css, '#garden-plugin-object-canvas-7')).toBe(3);
  });
});
