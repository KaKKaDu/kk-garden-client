/** @jest-environment jsdom */
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { GridConstants } from '@kk-garden/shared/constants';
import type { GardenDrawData } from '@kk-garden/shared/types';

const events: string[] = [];
type Context = { canvas: HTMLCanvasElement };
jest.unstable_mockModule('@/lib/canvas-layer/grid-drawer/grid-drawer', () => ({
  GridDrawer: class {
    constructor(
      readonly ctx: Context,
      readonly constants: GridConstants,
    ) {}
    async drawElements(elements: { name: string }[]) {
      events.push(...elements.map((element) => `draw ${element.name}`));
    }
  },
}));
jest.unstable_mockModule('@/lib/canvas-layer/sprite-drawer/sprite-drawer', () => ({
  SpriteDrawer: class {
    async loadSpritesheets(data: { name: string }[]) {
      events.push(...data.map((sprite) => `load ${sprite.name}`));
    }
    drawSprites(data: { name: string }[]) {
      events.push(...data.map((sprite) => `animate ${sprite.name}`));
    }
    clear() {
      events.push('clear');
    }
  },
}));

const { GardenPlugin } = await import('@/lib/canvas-layer/garden-plugin/garden-plugin');

const drawData = {
  tile: [{ name: 'tile' }],
  stones: [{ name: 'stone' }],
  trees: [{ name: 'tree' }],
  bushes: [{ name: 'bush' }],
} as unknown as GardenDrawData;
const createPlugin = () =>
  new GardenPlugin(400, new GridConstants(8, 10, 12), new GridConstants(16, 5, 6));

describe('GardenPlugin', () => {
  beforeEach(() => {
    events.length = 0;
    document.head.innerHTML = '';
    jest
      .spyOn(HTMLCanvasElement.prototype, 'getContext')
      .mockImplementation(() => ({}) as CanvasRenderingContext2D);
  });

  it('adds three canvases and the styles for one seed', () => {
    const container = document.createElement('div');

    const seed = createPlugin().init(container);

    const canvases = [...container.querySelectorAll('canvas')];
    expect(canvases.map((canvas) => canvas.id)).toEqual([
      `garden-plugin-tile-canvas-${seed}`,
      `garden-plugin-object-canvas-${seed}`,
      `garden-plugin-small-object-canvas-${seed}`,
    ]);
    expect(document.getElementById(`garden-plugin-canvas-styles-${seed}`)?.textContent).toContain(
      'max-width: 400px;',
    );
  });

  it('sizes the tree canvas by the large grid and the others by the small grid', () => {
    const container = document.createElement('div');

    createPlugin().init(container);

    expect([...container.querySelectorAll('canvas')].map((c) => [c.width, c.height])).toEqual([
      [80, 96],
      [80, 96],
      [80, 96],
    ]);
  });

  it('gives each init its own seed', () => {
    jest.spyOn(Math, 'random').mockReturnValueOnce(0.1).mockReturnValueOnce(0.2);
    const plugin = createPlugin();

    expect(plugin.init(document.createElement('div'))).toBe(100000000);
    expect(plugin.init(document.createElement('div'))).toBe(200000000);
  });

  it('draws tiles and stones, loads the sprites, then animates them', async () => {
    const plugin = createPlugin();
    const seed = plugin.init(document.createElement('div'));

    await plugin.draw(seed, drawData);

    expect(events).toEqual([
      'draw tile',
      'draw stone',
      'load tree',
      'load bush',
      'animate tree',
      'animate bush',
    ]);
  });

  it('does nothing for an unknown seed', async () => {
    await createPlugin().draw(123, drawData);

    expect(events).toEqual([]);
  });

  it('removes the canvases and styles and stops the sprites on terminate', async () => {
    const container = document.createElement('div');
    const plugin = createPlugin();
    const seed = plugin.init(container);
    await plugin.draw(seed, drawData);

    await plugin.terminate(seed);

    expect(container.innerHTML).toBe('');
    expect(document.head.innerHTML).toBe('');
    expect(events.slice(-2)).toEqual(['clear', 'clear']);
    await expect(plugin.terminate(seed)).resolves.toBeUndefined();
  });

  it('does not start sprites when terminated while drawing', async () => {
    const plugin = createPlugin();
    const seed = plugin.init(document.createElement('div'));

    const drawing = plugin.draw(seed, drawData);
    await plugin.terminate(seed);
    await drawing;

    expect(events.filter((event) => event.startsWith('animate'))).toEqual([]);
  });
});
