/** @jest-environment jsdom */
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import type { GridDrawerElement, SpriteData } from '@kk-garden/shared/types';
import { SpriteDrawer } from '@/lib/canvas-layer/sprite-drawer/sprite-drawer';

const gridDrawer = {
  drawElement: jest.fn<(element: GridDrawerElement, erase?: boolean) => Promise<void>>(
    async () => undefined,
  ),
  loadImage: jest.fn<(path: string) => Promise<unknown>>(async () => ({})),
};
const frameElements: Record<string, object> = {
  'frame-1': { x: 0, y: 0, width: 16, height: 16 },
  'frame-2': { x: 16, y: 0, width: 16, height: 16 },
};
const spriteData = (path = 'animation-spritesheet', coordinates?: { x: number; y: number }) =>
  ({
    sprite: {
      fps: 2,
      animation: ['frame-1', 'frame-2'],
      frames: { path, getElement: (key: string) => frameElements[key] },
    },
    cell: { row: 1, column: 2 },
    coordinates,
  }) as unknown as SpriteData;
const drawnFrames = (): unknown[] =>
  gridDrawer.drawElement.mock.calls.map(([frame]) => frame.element);

describe('SpriteDrawer', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
    jest.spyOn(Math, 'random').mockReturnValue(0.5);
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  it('loads the spritesheet of every sprite', async () => {
    await new SpriteDrawer(gridDrawer as never).loadSpritesheets([
      spriteData('animation-spritesheet'),
      spriteData('decorations-spritesheet'),
    ]);

    expect(gridDrawer.loadImage.mock.calls).toEqual([
      ['animation-spritesheet'],
      ['decorations-spritesheet'],
    ]);
  });

  it('starts animating after a random delay of up to 200 ms', () => {
    new SpriteDrawer(gridDrawer as never).drawSprites([spriteData()]);

    jest.advanceTimersByTime(100 + 499);
    expect(gridDrawer.drawElement).not.toHaveBeenCalled();
    jest.advanceTimersByTime(1);
    expect(gridDrawer.drawElement).toHaveBeenCalledTimes(1);
  });

  it('cycles through the frames at the sprite speed', () => {
    new SpriteDrawer(gridDrawer as never).drawSprites([spriteData()]);

    jest.advanceTimersByTime(100 + 500 * 3);

    expect(drawnFrames()).toEqual([
      frameElements['frame-2'],
      frameElements['frame-1'],
      frameElements['frame-2'],
    ]);
  });

  it('erases the old frame and keeps the cell and offset', () => {
    new SpriteDrawer(gridDrawer as never).drawSprites([spriteData(undefined, { x: 3, y: 4 })]);

    jest.advanceTimersByTime(600);

    expect(gridDrawer.drawElement).toHaveBeenCalledWith(
      expect.objectContaining({
        spritesheetPath: 'animation-spritesheet',
        cell: { row: 1, column: 2 },
        innerCoordinates: { x: 3, y: 4 },
        index: 0,
      }),
      true,
    );
  });

  it('stops every animation when cleared, also before it started', () => {
    const drawer = new SpriteDrawer(gridDrawer as never);
    drawer.drawSprites([spriteData()]);
    jest.advanceTimersByTime(600);
    drawer.drawSprites([spriteData()]);

    drawer.clear();
    jest.advanceTimersByTime(5_000);

    expect(gridDrawer.drawElement).toHaveBeenCalledTimes(1);
  });

  it('does nothing for an empty list', () => {
    new SpriteDrawer(gridDrawer as never).drawSprites([]);

    jest.advanceTimersByTime(5_000);

    expect(gridDrawer.drawElement).not.toHaveBeenCalled();
  });

  // Issue 2 in ISSUES-tests-modules-31-42.md: trees and bushes stay invisible until the first tick.
  it.failing('draws the first frame right away', () => {
    new SpriteDrawer(gridDrawer as never).drawSprites([spriteData()]);

    expect(drawnFrames()).toEqual([frameElements['frame-1']]);
  });
});
