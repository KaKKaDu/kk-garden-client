/** @jest-environment jsdom */
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { constants, garden, type Garden } from './ownership-fixtures';

type OwnedGardenState = {
  constants: typeof constants | null;
  error: string | null;
  isLoading: boolean;
  garden: Garden | null;
  retry: () => Promise<void>;
};
let state: OwnedGardenState;

jest.unstable_mockModule(
  '@/components/ownership/AssignedGardenView/use-owned-garden/use-owned-garden',
  () => ({ useOwnedGarden: () => state }),
);
jest.unstable_mockModule(
  '@/components/ownership/AssignedGardenCertificateHeader/AssignedGardenCertificateHeader',
  () => ({ AssignedGardenCertificateHeader: () => <header>certificate</header> }),
);
jest.unstable_mockModule(
  '@/components/ownership/AssignedGardenVisualisationPanel/AssignedGardenVisualisationPanel',
  () => ({
    AssignedGardenVisualisationPanel: (props: { data: Garden; visualisationLabel: string }) => (
      <div data-id={props.data.visualisationId}>{props.visualisationLabel}</div>
    ),
  }),
);

const { AssignedGardenView } =
  await import('@/components/ownership/AssignedGardenView/AssignedGardenView');

describe('AssignedGardenView', () => {
  beforeEach(() => {
    state = {
      constants,
      error: null,
      isLoading: false,
      garden: garden(),
      retry: jest.fn(async () => undefined),
    };
  });

  it('shows the certificate with the garden', () => {
    render(<AssignedGardenView />);

    expect(screen.getByRole('region', { name: 'Your assigned garden' })).toBeTruthy();
    expect(screen.getByRole('article', { name: 'Garden ownership certificate' })).toBeTruthy();
    expect(screen.getByText('certificate')).toBeTruthy();
    expect(screen.getByText('Your assigned garden').getAttribute('data-id')).toBe('garden-1');
  });

  it('shows only the loading state while loading', () => {
    state.isLoading = true;

    render(<AssignedGardenView />);

    expect(screen.getByRole('status').textContent).toBe('Loading your garden...');
    expect(screen.queryByRole('article')).toBeNull();
  });

  it('shows an error with a retry', async () => {
    state = { ...state, error: 'No garden', garden: null };
    render(<AssignedGardenView />);

    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Try again' })));

    expect(screen.getByRole('alert').textContent).toContain('No garden');
    expect(state.retry).toHaveBeenCalledTimes(1);
  });

  it('shows nothing more without constants', () => {
    state.constants = null;

    render(<AssignedGardenView />);

    expect(screen.queryByRole('article')).toBeNull();
  });
});
