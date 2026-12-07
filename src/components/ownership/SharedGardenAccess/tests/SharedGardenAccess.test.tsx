/** @jest-environment jsdom */
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, screen } from '@testing-library/react';
import type { GardenViewResponse, ProfileOwnerResponse } from '@kk-garden/shared/schemas';
import { fail, sharedGarden } from './shared-garden-fixtures';

type ViewState =
  | { grantId: string; requestId: number; status: 'loading' | 'denied' | 'error' }
  | { grantId: string; requestId: number; status: 'success'; garden: GardenViewResponse };
let view: { state: ViewState; retry: () => void };
const setAccentColor = jest.fn<(hex: string) => { success: boolean }>(() => ({ success: true }));
const report = jest.fn<(scope: string, result: unknown) => void>();

jest.unstable_mockModule(
  '@/components/ownership/SharedGardenAccess/use-shared-garden/use-shared-garden',
  () => ({ useSharedGarden: () => view }),
);
jest.unstable_mockModule('@/services/theme/theme.container', () => ({
  getThemeService: () => ({ setAccentColor }),
}));
jest.unstable_mockModule('@/services/logger/logger.container', () => ({
  getLoggerService: () => ({ report }),
}));
jest.unstable_mockModule(
  '@/components/ownership/AssignedGardenCertificateHeader/AssignedGardenCertificateHeader',
  () => ({
    AssignedGardenCertificateHeader: ({
      profileOverride,
    }: {
      profileOverride: { displayName: string };
    }) => <header>certificate of {profileOverride.displayName}</header>,
  }),
);
jest.unstable_mockModule(
  '@/components/ownership/AssignedGardenVisualisationPanel/AssignedGardenVisualisationPanel',
  () => ({
    AssignedGardenVisualisationPanel: (props: {
      data: { visualisationId: string };
      visualisationLabel: string;
    }) => <div data-id={props.data.visualisationId}>{props.visualisationLabel}</div>,
  }),
);

const { useProfileStore } = await import('@/features/profile/store/profile.store');
const { SharedGardenAccess } =
  await import('@/components/ownership/SharedGardenAccess/SharedGardenAccess');

const base = { grantId: 'grant-1', requestId: 0 };

describe('SharedGardenAccess', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    setAccentColor.mockReturnValue({ success: true });
    useProfileStore.setState({
      profile: { accent: { effectiveHex: '#336633' } } as ProfileOwnerResponse,
    });
    view = { state: { ...base, status: 'loading' }, retry: jest.fn() };
  });

  it('shows the loading state and a link back to the main site', () => {
    const { container } = render(<SharedGardenAccess grantId="grant-1" />);

    expect(screen.getByRole('status').textContent).toBe('Checking garden access...');
    const back = container.querySelector('a[aria-label="Return to the main site"]');
    expect(back?.getAttribute('href')).toBe('/');
    expect(setAccentColor).not.toHaveBeenCalled();
  });

  it('explains when access is denied', () => {
    view.state = { ...base, status: 'denied' };

    render(<SharedGardenAccess grantId="grant-1" />);

    expect(
      screen.getByRole('heading', { name: 'You do not have access to this garden' }),
    ).toBeTruthy();
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('shows an error with a retry button', async () => {
    view.state = { ...base, status: 'error' };
    render(<SharedGardenAccess grantId="grant-1" />);

    expect(screen.getByRole('alert').textContent).toContain('Garden unavailable');
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Try again' })));

    expect(view.retry).toHaveBeenCalledTimes(1);
  });

  it("shows the owner's certificate and garden", () => {
    view.state = { ...base, status: 'success', garden: sharedGarden() };

    render(<SharedGardenAccess grantId="grant-1" />);

    expect(screen.getByRole('article', { name: 'Garden ownership certificate' })).toBeTruthy();
    expect(screen.getByText('certificate of Ivy Owner')).toBeTruthy();
    expect(screen.getByText('Shared garden visualisation').getAttribute('data-id')).toBe(
      'garden-1',
    );
  });

  it("uses the owner's accent and restores the viewer's on leaving", () => {
    view.state = { ...base, status: 'success', garden: sharedGarden('#aa3366') };
    const { unmount } = render(<SharedGardenAccess grantId="grant-1" />);

    expect(setAccentColor).toHaveBeenCalledWith('#aa3366');
    unmount();

    expect(setAccentColor).toHaveBeenLastCalledWith('#336633');
    expect(report).not.toHaveBeenCalled();
  });

  it('reports accent failures without breaking the view', () => {
    const failure = fail('bad colour');
    setAccentColor.mockReturnValue(failure);
    view.state = { ...base, status: 'success', garden: sharedGarden() };
    const { unmount } = render(<SharedGardenAccess grantId="grant-1" />);

    expect(report).toHaveBeenCalledWith('sharing.applyOwnerAccent', failure);
    unmount();
    expect(report).toHaveBeenLastCalledWith('sharing.restoreViewerAccent', failure);
  });
});
