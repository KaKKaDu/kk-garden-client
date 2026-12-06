/** @jest-environment jsdom */
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, screen } from '@testing-library/react';

type Accent = {
  accentHex: string;
  feedback: { kind: 'error' | 'success'; message: string } | null;
  hasChanges: boolean;
  hasCustomAccent: boolean;
  isConfigured: boolean;
  isSaving: boolean;
  previewAccent: jest.Mock<(hex: string) => void>;
  resetPreview: jest.Mock<() => void>;
  resetAccent: jest.Mock<() => Promise<boolean>>;
  saveAccent: jest.Mock<() => Promise<boolean>>;
};
let accent: Accent;

jest.unstable_mockModule(
  '@/components/header/AccentColorPickerButton/use-profile-accent/use-profile-accent',
  () => ({ useProfileAccent: () => accent }),
);
jest.unstable_mockModule('@/components/header/ProjectStyleMenuIcon/ProjectStyleMenuIcon', () => ({
  ProjectStyleMenuIcon: () => <span data-icon="brush" />,
}));

const { AccentColorPickerButton } =
  await import('@/components/header/AccentColorPickerButton/AccentColorPickerButton');

const renderButton = (props: { isMenuOpen?: boolean; isMobile?: boolean | null } = {}) =>
  render(
    <AccentColorPickerButton
      isMenuOpen={props.isMenuOpen ?? true}
      isMobile={props.isMobile ?? false}
    />,
  );
const openPicker = async (): Promise<void> => {
  await act(async () => {
    fireEvent.click(screen.getByLabelText('Choose profile accent colour'));
  });
};
const button = (name: string): HTMLButtonElement =>
  screen.getByRole('button', { name }) as HTMLButtonElement;

describe('AccentColorPickerButton', () => {
  beforeEach(() => {
    accent = {
      accentHex: '#336633',
      feedback: null,
      hasChanges: false,
      hasCustomAccent: false,
      isConfigured: true,
      isSaving: false,
      previewAccent: jest.fn(),
      resetPreview: jest.fn(),
      resetAccent: jest.fn(async () => true),
      saveAccent: jest.fn(async () => true),
    };
  });

  it('disables the trigger until the profile is set up', () => {
    accent.isConfigured = false;

    renderButton();

    const trigger = screen.getByLabelText('Set up your profile to choose an accent colour');
    expect((trigger as HTMLButtonElement).disabled).toBe(true);
  });

  it('hides the trigger from keyboard and screen readers while the mobile menu is closed', () => {
    renderButton({ isMenuOpen: false, isMobile: true });

    const trigger = screen.getByLabelText('Choose profile accent colour', { selector: 'button' });
    expect(trigger.getAttribute('aria-hidden')).toBe('true');
    expect(trigger.getAttribute('tabindex')).toBe('-1');
  });

  it('opens a dialog with the current color', async () => {
    renderButton();

    await openPicker();

    expect(screen.getByText('Profile accent colour')).toBeTruthy();
    expect(screen.getByLabelText('Selected accent colour').textContent).toBe('#336633');
    expect(screen.queryByRole('button', { name: 'Use default' })).toBeNull();
  });

  it('allows saving only when the color changed', async () => {
    const { unmount } = renderButton();
    await openPicker();
    expect(button('Save').disabled).toBe(true);
    unmount();

    accent.hasChanges = true;
    renderButton();
    await openPicker();
    await act(async () => {
      fireEvent.click(button('Save'));
    });

    expect(button('Save').disabled).toBe(false);
    expect(accent.saveAccent).toHaveBeenCalledTimes(1);
  });

  it('resets the preview when cancelled', async () => {
    renderButton();
    await openPicker();

    await act(async () => {
      fireEvent.click(button('Cancel'));
    });

    expect(accent.resetPreview).toHaveBeenCalled();
  });

  it('offers the default color only for a custom accent', async () => {
    accent.hasCustomAccent = true;
    renderButton();
    await openPicker();

    await act(async () => {
      fireEvent.click(button('Use default'));
    });

    expect(accent.resetAccent).toHaveBeenCalledTimes(1);
  });

  it('shows errors as alerts and success as status', async () => {
    accent.feedback = { kind: 'error', message: 'Could not save your accent colour.' };
    const { unmount } = renderButton();
    await openPicker();
    expect(screen.getByRole('alert').textContent).toBe('Could not save your accent colour.');
    unmount();

    accent.feedback = { kind: 'success', message: 'Accent colour saved.' };
    renderButton();
    await openPicker();
    expect(screen.getByText('Accent colour saved.').getAttribute('role')).toBe('status');
  });

  it('shows saving and blocks the buttons while saving', async () => {
    accent = { ...accent, isSaving: true, hasChanges: true, hasCustomAccent: true };
    renderButton();
    await openPicker();

    expect(button('Saving...').disabled).toBe(true);
    expect(button('Cancel').disabled).toBe(true);
    expect(button('Use default').disabled).toBe(true);
  });
});
