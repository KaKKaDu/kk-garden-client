/** @jest-environment jsdom */
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, render, screen } from '@testing-library/react';

type Fn = (...args: unknown[]) => unknown;
const setAccentColor = jest.fn<Fn>();
const report = jest.fn<Fn>();

jest.unstable_mockModule('@/services/theme/theme.container', () => ({
  getThemeService: () => ({ setAccentColor }),
}));
jest.unstable_mockModule('@/services/logger/logger.container', () => ({
  getLoggerService: () => ({ report }),
}));

const { useProfileStore } = await import('@/features/profile/store/profile.store');
const { AccentThemeProvider } =
  await import('@/components/providers/AccentThemeProvider/AccentThemeProvider');
const { configuredProfile, fail, ok } = await import('./accent-fixtures');

describe('AccentThemeProvider', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    setAccentColor.mockReturnValue(ok({ applied: true }));
    useProfileStore.setState({ profile: null });
  });

  it('renders its children', () => {
    render(
      <AccentThemeProvider>
        <p>garden</p>
      </AccentThemeProvider>,
    );

    expect(screen.getByText('garden')).toBeTruthy();
  });

  it('applies the default accent without a profile', () => {
    render(<AccentThemeProvider>x</AccentThemeProvider>);

    expect(setAccentColor).toHaveBeenCalledWith('#7DBE5E');
  });

  it('applies the accent of the profile', () => {
    useProfileStore.setState({ profile: configuredProfile({ effectiveHex: '#336633' }) });

    render(<AccentThemeProvider>x</AccentThemeProvider>);

    expect(setAccentColor).toHaveBeenCalledWith('#336633');
  });

  it('applies the accent again only when it changes', () => {
    const { rerender } = render(<AccentThemeProvider>x</AccentThemeProvider>);
    rerender(<AccentThemeProvider>y</AccentThemeProvider>);

    act(() => {
      useProfileStore.setState({ profile: configuredProfile({ effectiveHex: '#aa0000' }) });
    });

    expect(setAccentColor.mock.calls.map(([hex]) => hex)).toEqual(['#7DBE5E', '#aa0000']);
  });

  it('logs when the theme cannot be applied', () => {
    setAccentColor.mockReturnValue(fail('no document'));

    render(<AccentThemeProvider>x</AccentThemeProvider>);

    expect(report).toHaveBeenCalledWith('theme.setAccentColor', fail('no document'));
  });
});
