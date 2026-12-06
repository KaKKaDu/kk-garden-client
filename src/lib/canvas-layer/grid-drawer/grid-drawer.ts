import { getSpritesheetAsset } from '@kk-garden/shared/assets';
import { GridConstants } from '@kk-garden/shared/constants';
import type { GridDrawerElement, Nullable, SpritesheetPath } from '@kk-garden/shared/types';
import type { CanvasContext } from '@/lib/canvas-layer/context/canvas-context';

type ElementLayerMapTuple = [number, GridDrawerElement[]];

export class GridDrawer {
  private ctx: CanvasContext;
  private images = new Map<SpritesheetPath, HTMLImageElement>();
  private readonly consts: GridConstants;

  public constructor(context: CanvasContext, constants: GridConstants) {
    this.ctx = context;
    this.consts = constants;
  }

  public async drawElement(element: GridDrawerElement, erase: boolean = false): Promise<void> {
    const img: HTMLImageElement = await this.loadImage(element.spritesheetPath);
    const { x: srcX, y: srcY, width: srcWidth, height: srcHeight } = element.element;
    const { row, column } = element.cell;
    const { x: canvasX, y: canvasY } = {
      x: column * this.consts.cellSize + (element.innerCoordinates?.x || 0),
      y: row * this.consts.cellSize + (element.innerCoordinates?.y || 0),
    };
    this.ctx.useContext((context: CanvasRenderingContext2D): void => {
      if (erase) {
        context.clearRect(
          canvasX,
          canvasY,
          element.sizes?.width || srcWidth,
          element.sizes?.height || srcHeight,
        );
      }
      context.drawImage(
        img,
        srcX,
        srcY,
        srcWidth,
        srcHeight,
        canvasX,
        canvasY,
        element.sizes?.width || srcWidth,
        element.sizes?.height || srcHeight,
      );
    });
  }

  public async drawElements(elements: GridDrawerElement[]): Promise<void> {
    const elementLayers: Map<number, GridDrawerElement[]> = new Map<number, GridDrawerElement[]>();
    for (const el of elements) {
      const { index } = el;
      if (!elementLayers.has(index)) {
        elementLayers.set(index, [el]);
      } else {
        elementLayers.get(index)?.push(el);
      }
    }
    const sortedLayers: ElementLayerMapTuple[] = Array.from(elementLayers.entries()).sort(
      (a: ElementLayerMapTuple, b: ElementLayerMapTuple) => a[0] - b[0],
    );

    for (const [, layerElements] of sortedLayers) {
      await Promise.all(layerElements.map((el) => this.drawElement(el)));
    }
  }

  public loadImage = async (path: SpritesheetPath): Promise<HTMLImageElement> => {
    const retrieveImage: Nullable<HTMLImageElement> = this.images.get(path);
    if (retrieveImage) {
      return retrieveImage;
    } else {
      return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => {
          this.images.set(path, img);
          return resolve(img);
        };
        img.onerror = () => reject(new Error(`Spritesheet ${path} could not be loaded.`));
        img.src = getSpritesheetAsset(path);
      });
    }
  };
}
