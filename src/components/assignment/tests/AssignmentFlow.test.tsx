/** @jest-environment jsdom */
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { constants, generation, type Generation } from './assignment-fixtures';

type FlowState = {
  constants: typeof constants | null;
  currentIndex: number;
  error: string | null;
  isAssigning: boolean;
  isLoading: boolean;
  isLoadingMore: boolean;
  pendingId: string | null;
  retryAction: 'initial' | 'more' | 'assign' | null;
  selectedVisualisationId: string | null;
  visualisations: Generation[];
  assignSelected: () => Promise<void>;
  loadMore: () => Promise<void>;
  retry: () => Promise<void>;
  selectVisualisation: (id: string) => void;
  setCurrentIndex: (updater: (index: number) => number) => void;
};
let flow: FlowState;

jest.unstable_mockModule(
  '@/components/assignment/AssignmentFlow/use-assignment-flow/use-assignment-flow',
  () => ({ useAssignmentFlow: () => flow }),
);
jest.unstable_mockModule(
  '@/components/visualisation/GardenVisualisation/GardenVisualisation',
  () => ({
    GardenVisualisation: ({ ariaLabel, data }: { ariaLabel: string; data: Generation }) => (
      <div aria-label={ariaLabel} data-id={data.visualisationId} role="img" />
    ),
  }),
);

const { AssignmentFlow } = await import('@/components/assignment/AssignmentFlow/AssignmentFlow');

const button = (name: string) => screen.getByRole('button', { name }) as HTMLButtonElement;
const click = async (name: string) => act(async () => fireEvent.click(button(name)));

describe('AssignmentFlow', () => {
  beforeEach(() => {
    flow = {
      constants,
      currentIndex: 0,
      error: null,
      isAssigning: false,
      isLoading: false,
      isLoadingMore: false,
      pendingId: 'pending-1',
      retryAction: null,
      selectedVisualisationId: null,
      visualisations: ['a', 'b', 'c'].map(generation),
      assignSelected: jest.fn(async () => undefined),
      loadMore: jest.fn(async () => undefined),
      retry: jest.fn(async () => undefined),
      selectVisualisation: jest.fn(),
      setCurrentIndex: jest.fn(),
    };
  });

  it('shows the loading state', () => {
    flow = { ...flow, isLoading: true, visualisations: [] };

    render(<AssignmentFlow />);

    expect(screen.getByRole('heading', { name: 'Choose your garden' })).toBeTruthy();
    expect(screen.getByRole('status').textContent).toBe('Generating your first three gardens...');
  });

  it('shows the current garden with its position', () => {
    flow.currentIndex = 1;

    render(<AssignmentFlow />);

    expect(screen.getByRole('img', { name: 'Garden option 2' }).getAttribute('data-id')).toBe('b');
    expect(screen.getByRole('group', { name: 'Garden 2 of 3' })).toBeTruthy();
  });

  it('moves between gardens within the list', async () => {
    flow.currentIndex = 2;
    render(<AssignmentFlow />);
    expect(button('Next').disabled).toBe(true);

    await click('Previous');
    const update = (flow.setCurrentIndex as jest.Mock).mock.calls[0][0] as (
      index: number,
    ) => number;

    expect(update(2)).toBe(1);
    expect(update(0)).toBe(0);
  });

  it('selects the current garden, then allows confirming it', async () => {
    const { rerender } = render(<AssignmentFlow />);
    expect(button('Confirm and assign').disabled).toBe(true);

    await click('Select this garden');
    expect(flow.selectVisualisation).toHaveBeenCalledWith('a');

    flow = { ...flow, selectedVisualisationId: 'a' };
    rerender(<AssignmentFlow />);
    expect(button('Selected').getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByText('Selected · Garden 1 of 3')).toBeTruthy();
    await click('Confirm and assign');
    expect(flow.assignSelected).toHaveBeenCalledTimes(1);
  });

  it('locks browsing and new batches once a garden is selected', () => {
    flow = { ...flow, currentIndex: 1, selectedVisualisationId: 'b' };

    render(<AssignmentFlow />);

    expect(button('Previous').disabled).toBe(true);
    expect(button('Next').disabled).toBe(true);
    expect(button('Show three more').disabled).toBe(true);
  });

  it('asks for three more gardens', async () => {
    render(<AssignmentFlow />);

    await click('Show three more');

    expect(flow.loadMore).toHaveBeenCalledTimes(1);
  });

  it('shows an error with a retry button only when a retry is possible', async () => {
    flow = { ...flow, error: 'Too many generations', retryAction: 'more' };
    const { rerender } = render(<AssignmentFlow />);
    await click('Try again');
    expect(flow.retry).toHaveBeenCalledTimes(1);

    flow = { ...flow, error: 'Select a garden before confirming assignment.', retryAction: null };
    rerender(<AssignmentFlow />);
    expect(screen.getByRole('alert').textContent).toBe(
      'Select a garden before confirming assignment.',
    );
    expect(screen.queryByRole('button', { name: 'Try again' })).toBeNull();
  });

  it('says when no gardens are available', () => {
    flow = { ...flow, visualisations: [], pendingId: null };

    render(<AssignmentFlow />);

    expect(screen.getByRole('status').textContent).toBe(
      'No visualisations are available right now.',
    );
  });
});
