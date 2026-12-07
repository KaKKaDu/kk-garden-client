import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { GridConstants } from '@kk-garden/shared/constants';
import type { GridDrawerElement } from '@kk-garden/shared/types';
import { GridDrawer } from '@/lib/canvas-layer/grid-drawer/grid-drawer';

let failingSources: string[] = [];
const createdImages: FakeImage[] = [];
class FakeImage {
  onload: (() => void) | null = null;
  onerror: (() => void) | null = null;
  private source = '';
  constructor() {
    createdImages.push(this);
  }
  get src(): string {
    return this.source;
  }
  set src(value: string) {
    this.source = value;
    queueMicrotask(() =>
      failingSources.some((part) => value.includes(part)) ? this.onerror?.() : this.onload?.(),
    );
  }
}

const context = { clearRect: jest.fn(), drawImage: jest.fn() };
const canvasContext = {
  useContext: (callback: (ctx: typeof context) => void) => callback(context),
};
const element = (fields: Partial<GridDrawerElement> = {}): GridDrawerElement => ({
  spritesheetPath: 'tiles-spritesheet',
  element: { x: 16, y: 32, width: 8, height: 8 },
  cell: { row: 2, column: 3 },
  index: 0,
  ...fields,
});
const createDrawer = () => new GridDrawer(canvasContext as never, new GridConstants(8, 10, 10));

describe('GridDrawer', () => {
  const realImage = globalThis.Image;

  beforeEach(() => {
    jest.clearAllMocks();
    failingSources = [];
    createdImages.length = 0;
    globalThis.Image = FakeImage as never;
  });

  afterEach(() => {
    globalThis.Image = realImage;
  });

  it('draws an element at its cell', async () => {
    await createDrawer().drawElement(element());

    expect(context.drawImage).toHaveBeenCalledWith(
      expect.any(FakeImage),
      16,
      32,
      8,
      8,
      24,
      16,
      8,
      8,
    );
    expect(context.clearRect).not.toHaveBeenCalled();
  });

  it('adds the inner offset and uses a custom size', async () => {
    await createDrawer().drawElement(
      element({ innerCoordinates: { x: 2, y: 3 }, sizes: { width: 16, height: 12 } }),
    );

    expect(context.drawImage.mock.calls[0].slice(5)).toEqual([26, 19, 16, 12]);
  });

  it('clears the area first when erasing', async () => {
    await createDrawer().drawElement(element(), true);

    expect(context.clearRect).toHaveBeenCalledWith(24, 16, 8, 8);
  });

  it('loads each spritesheet once and reuses it', async () => {
    const drawer = createDrawer();

    const first = await drawer.loadImage('tiles-spritesheet');
    const second = await drawer.loadImage('tiles-spritesheet');

    expect(second).toBe(first);
    expect(createdImages).toHaveLength(1);
    expect(first.src).toContain('tiles_spritesheet.png');
  });

  it('rejects when a spritesheet cannot be loaded, and tries again next time', async () => {
    const drawer = createDrawer();
    failingSources = ['stones'];

    await expect(drawer.loadImage('stones-spritesheet')).rejects.toThrow(
      'Spritesheet stones-spritesheet could not be loaded.',
    );
    failingSources = [];
    await expect(drawer.loadImage('stones-spritesheet')).resolves.toBeInstanceOf(FakeImage);
  });

  it('draws layers in index order', async () => {
    await createDrawer().drawElements([
      element({ index: 2, cell: { row: 0, column: 2 } }),
      element({ index: 0, cell: { row: 0, column: 0 } }),
      element({ index: 1, cell: { row: 0, column: 1 } }),
      element({ index: 0, cell: { row: 1, column: 0 } }),
    ]);

    expect(context.drawImage.mock.calls.map((call) => [call[5], call[6]])).toEqual([
      [0, 0],
      [0, 8],
      [8, 0],
      [16, 0],
    ]);
  });

  it('draws nothing for an empty list', async () => {
    await createDrawer().drawElements([]);

    expect(context.drawImage).not.toHaveBeenCalled();
  });
});
