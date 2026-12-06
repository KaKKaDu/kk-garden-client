import { AnimatedSprite } from '@kk-garden/shared/sets';
import type {
  Cell,
  Coordinates,
  GridDrawerElement,
  SpriteData,
  SpritesheetElement,
} from '@kk-garden/shared/types';
import type { GridDrawer } from '@/lib/canvas-layer/grid-drawer/grid-drawer';

type ActiveSpriteState = {
  frames: GridDrawerElement[];
  frameIndex: number;
};

type SpriteManager = {
  draw: () => void;
  clear: () => void;
};

export class SpriteDrawer {
  private readonly drawer: GridDrawer;
  private readonly spriteManagers: Set<SpriteManager> = new Set<SpriteManager>();

  public constructor(gridDrawer: GridDrawer) {
    this.drawer = gridDrawer;
  }

  public drawSprites(data: SpriteData[]): void {
    data.forEach((spriteData: SpriteData) => {
      const { sprite, cell, coordinates } = spriteData;
      const manager: SpriteManager = this.createSprite(sprite, cell, coordinates);
      this.spriteManagers.add(manager);
      manager.draw();
    });
  }

  public async loadSpritesheets(data: SpriteData[]): Promise<void> {
    await Promise.all(
      data.map((spriteData: SpriteData) => this.drawer.loadImage(spriteData.sprite.frames.path)),
    );
  }

  public clear(): void {
    this.spriteManagers.forEach((manager: SpriteManager) => manager.clear());
    this.spriteManagers.clear();
  }

  private createSprite(
    sprite: AnimatedSprite<string>,
    cell: Cell,
    coordinates?: Coordinates,
  ): SpriteManager {
    const frames: GridDrawerElement[] = [];
    sprite.animation.forEach((frameKey: string) =>
      frames.push({
        spritesheetPath: sprite.frames.path,
        element: sprite.frames.getElement(frameKey) as SpritesheetElement,
        cell,
        innerCoordinates: coordinates || undefined,
        index: 0,
      }),
    );
    const state: ActiveSpriteState = {
      frames,
      frameIndex: 0,
    };
    const interval: number = Math.floor(1000 / sprite.fps);
    const initialDelay: number = Math.random() * 200;
    let delayRef: number | null = null;
    let intervalRef: number | null = null;
    const manager: SpriteManager = {
      draw: () => {
        delayRef = window.setTimeout(() => {
          delayRef = null;
          intervalRef = window.setInterval(() => {
            state.frameIndex++;
            if (state.frameIndex >= state.frames.length) {
              state.frameIndex = 0;
            }
            const nextFrame: GridDrawerElement = {
              ...state.frames[state.frameIndex],
            };
            this.drawer.drawElement(nextFrame, true);
          }, interval);
        }, initialDelay);
      },
      clear: () => {
        if (delayRef !== null) {
          window.clearTimeout(delayRef);
          delayRef = null;
        }
        if (intervalRef !== null) {
          window.clearInterval(intervalRef);
          intervalRef = null;
        }
      },
    };
    return manager;
  }
}
