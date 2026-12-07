/** @jest-environment jsdom */
import { afterEach, beforeAll, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, screen } from '@testing-library/react';
import type { GardenDrawDataDto } from '@kk-garden/shared/types';
import { constants } from './ownership-fixtures';

jest.unstable_mockModule(
  '@/components/visualisation/GardenVisualisation/GardenVisualisation',
  () => ({
    GardenVisualisation: ({ size }: { size: number }) => <div data-size={size} />,
  }),
);

const { AssignedGardenVisualisationPanel } =
  await import('@/components/ownership/AssignedGardenVisualisationPanel/AssignedGardenVisualisationPanel');

const data = {} as GardenDrawDataDto;
const renderPanel = (props: { expandedTitle?: string; expandedLoadingText?: string } = {}) =>
  render(
    <AssignedGardenVisualisationPanel
      constants={constants}
      data={data}
      visualisationLabel="Your assigned garden"
      {...props}
    />,
  );
const expand = async () =>
  act(async () => fireEvent.click(screen.getByRole('button', { name: 'View garden full screen' })));
const sizes = () =>
  [...document.querySelectorAll('[data-size]')].map((node) => node.getAttribute('data-size'));

describe('AssignedGardenVisualisationPanel', () => {
  beforeAll(() => {
    // jsdom has no modal dialogs; these stand-ins follow the browser behaviour.
    HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
      this.open = true;
    };
    HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
      this.open = false;
      this.dispatchEvent(new Event('close'));
    };
  });

  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('shows the garden at 640 px with an expand button', () => {
    renderPanel();

    expect(sizes()).toEqual(['640']);
    const button = screen.getByRole('button', { name: 'View garden full screen' });
    expect(button.getAttribute('aria-haspopup')).toBe('dialog');
    expect(button.getAttribute('aria-expanded')).toBe('false');
  });

  it('opens a modal dialog with a large garden', async () => {
    renderPanel();

    await expand();

    const dialog = document.querySelector('dialog');
    expect(dialog?.open).toBe(true);
    expect(screen.getByRole('heading', { name: 'Your garden, expanded' })).toBeTruthy();
    expect(sizes()).toEqual(['640', '1200']);
  });

  it('shows a loading state for one second after opening', async () => {
    renderPanel();
    await expand();
    expect(screen.getByRole('status').textContent).toBe('Preparing your garden...');

    await act(async () => jest.advanceTimersByTime(1_000));

    expect(screen.queryByRole('status')).toBeNull();
  });

  it('closes from the close button', async () => {
    renderPanel();
    await expand();

    await act(async () =>
      fireEvent.click(screen.getByRole('button', { name: 'Close full-screen garden view' })),
    );

    expect(document.querySelector('dialog')).toBeNull();
    expect(
      screen.getByRole('button', { name: 'View garden full screen' }).getAttribute('aria-expanded'),
    ).toBe('false');
  });

  it('takes a custom title and loading text', async () => {
    renderPanel({ expandedTitle: "Ivy's garden", expandedLoadingText: 'Loading...' });

    await expand();

    expect(screen.getByRole('heading', { name: "Ivy's garden" })).toBeTruthy();
    expect(screen.getByRole('status').textContent).toBe('Loading...');
  });
});
