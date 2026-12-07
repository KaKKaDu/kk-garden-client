import { describe, expect, it, jest } from '@jest/globals';
import { CanvasContext } from '@/lib/canvas-layer/context/canvas-context';

const createCanvas = (hasContext = true) => {
  const context = { imageSmoothingEnabled: false, imageSmoothingQuality: 'low' };
  const canvas = {
    width: 300,
    height: 150,
    getContext: jest.fn<(kind: string) => unknown>(() => (hasContext ? context : null)),
  };
  return { canvas, context };
};

describe('CanvasContext', () => {
  it('asks the canvas for a 2D context', () => {
    const { canvas } = createCanvas();

    new CanvasContext(canvas as never, { width: 10, height: 20 });

    expect(canvas.getContext).toHaveBeenCalledWith('2d');
  });

  it('sizes the canvas and turns on high quality smoothing', () => {
    const { canvas, context } = createCanvas();

    new CanvasContext(canvas as never, { width: 640, height: 480 });

    expect([canvas.width, canvas.height]).toEqual([640, 480]);
    expect(context).toEqual({ imageSmoothingEnabled: true, imageSmoothingQuality: 'high' });
  });

  it('gives the context to a callback', () => {
    const { canvas, context } = createCanvas();
    const callback = jest.fn();

    new CanvasContext(canvas as never, { width: 1, height: 1 }).useContext(callback);

    expect(callback).toHaveBeenCalledWith(context);
  });

  it('skips callbacks when the canvas has no 2D context', () => {
    const { canvas } = createCanvas(false);
    const callback = jest.fn();

    new CanvasContext(canvas as never, { width: 640, height: 480 }).useContext(callback);

    expect(callback).not.toHaveBeenCalled();
  });

  it('leaves the canvas size alone without a 2D context', () => {
    const { canvas } = createCanvas(false);

    new CanvasContext(canvas as never, { width: 640, height: 480 });

    expect([canvas.width, canvas.height]).toEqual([300, 150]);
  });
});
