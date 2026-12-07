/** @jest-environment jsdom */
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { render, screen, waitFor } from '@testing-library/react';
import type { GardenDrawDataDto, GardenGridConstantsDto } from '@kk-garden/shared/types';

const plugins: { args: unknown[]; init: jest.Mock; draw: jest.Mock; terminate: jest.Mock }[] = [];
let drawResult: () => Promise<void> = async () => undefined;
let terminateResult: () => Promise<void> = async () => undefined;
let transformed: object | null = { tile: [] };
const report = jest.fn();

jest.unstable_mockModule('@/lib/canvas-layer/garden-plugin/garden-plugin', () => ({
  GardenPlugin: class {
    init = jest.fn(() => 7);
    draw = jest.fn(() => drawResult());
    terminate = jest.fn(() => terminateResult());
    constructor(...args: unknown[]) {
      plugins.push({ args, init: this.init, draw: this.draw, terminate: this.terminate });
    }
  },
}));
jest.unstable_mockModule('@kk-garden/shared/transformers', () => ({
  gardenDrawDataTransformer: { fromDto: () => transformed },
}));
jest.unstable_mockModule('@/services/logger/logger.container', () => ({
  getLoggerService: () => ({ report }),
}));

const { GardenVisualisation } =
  await import('@/components/visualisation/GardenVisualisation/GardenVisualisation');

const constants = {
  gridConstants: { size: 8, columns: 10, rows: 10 },
  largeGridConstants: { size: 16, columns: 5, rows: 5 },
} as GardenGridConstantsDto;
const data = { id: 'garden' } as unknown as GardenDrawDataDto;

describe('GardenVisualisation', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    plugins.length = 0;
    transformed = { tile: [] };
    drawResult = async () => undefined;
    terminateResult = async () => undefined;
  });

  it('is an image with the default label and size', () => {
    render(<GardenVisualisation constants={constants} data={data} />);

    const image = screen.getByRole('img', { name: 'Garden visualisation' });
    expect(image.style.maxWidth).toBe('512px');
  });

  it('takes a custom label, size and class', () => {
    render(
      <GardenVisualisation
        ariaLabel="Rose's garden"
        className="extra"
        constants={constants}
        data={data}
        size={256}
      />,
    );

    const image = screen.getByRole('img', { name: "Rose's garden" });
    expect(image.style.maxWidth).toBe('256px');
    expect(image.classList.contains('extra')).toBe(true);
  });

  it('draws the garden into its container', () => {
    render(<GardenVisualisation constants={constants} data={data} size={300} />);

    const [plugin] = plugins;
    expect(plugin.args[0]).toBe(300);
    expect(plugin.args.slice(1).map((grid) => (grid as { cellSize: number }).cellSize)).toEqual([
      8, 16,
    ]);
    expect(plugin.init).toHaveBeenCalledWith(screen.getByRole('img'));
    expect(plugin.draw).toHaveBeenCalledWith(7, transformed);
  });

  it('shows an error and logs it when the data cannot be transformed', () => {
    transformed = null;

    render(<GardenVisualisation constants={constants} data={data} />);

    expect(screen.getByRole('alert').textContent).toBe(
      'This garden visualisation could not be displayed.',
    );
    expect(screen.queryByRole('img')).toBeNull();
    expect(report).toHaveBeenCalledWith('visualisation.draw', expect.anything());
    expect(plugins).toHaveLength(0);
  });

  it('shows an error when drawing fails', async () => {
    drawResult = async () => {
      throw new Error('Spritesheet missing');
    };

    render(<GardenVisualisation constants={constants} data={data} />);

    expect(await screen.findByRole('alert')).toBeTruthy();
  });

  it('terminates the drawing on unmount and logs a failed termination', async () => {
    terminateResult = async () => {
      throw new Error('Already gone');
    };
    const { unmount } = render(<GardenVisualisation constants={constants} data={data} />);

    unmount();

    expect(plugins[0].terminate).toHaveBeenCalledWith(7);
    await waitFor(() =>
      expect(report).toHaveBeenCalledWith('visualisation.terminate', expect.anything()),
    );
  });

  it('draws again with a new plugin when the data changes', () => {
    const { rerender } = render(<GardenVisualisation constants={constants} data={data} />);

    rerender(<GardenVisualisation constants={constants} data={{ ...data }} />);

    expect(plugins).toHaveLength(2);
    expect(plugins[0].terminate).toHaveBeenCalledTimes(1);
  });
});
