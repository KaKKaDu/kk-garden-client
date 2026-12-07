/** @jest-environment jsdom */
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, screen } from '@testing-library/react';
import type { ProfileOwnerResponse } from '@kk-garden/shared/schemas';

jest.unstable_mockModule('@/components/header/ProjectStyleMenuIcon/ProjectStyleMenuIcon', () => ({
  ProjectStyleMenuIcon: ({ name }: { name: string }) => <i data-icon={name} />,
}));

const { useProfileStore } = await import('@/features/profile/store/profile.store');
const { VerificationHeader } =
  await import('@/components/verification/VerificationHeader/VerificationHeader');

const profile = {
  configured: true,
  displayName: 'Rose Gardener',
  bio: 'Grows tulips.',
  accent: { effectiveHex: '#336633' },
  avatar: { url: 'https://cdn.garden.test/rose.png', expiresAt: '2026-12-08T10:00:00.000Z' },
  lookupCode: 'ABCDEFGHJKMNPQRS',
} as ProfileOwnerResponse;

describe('VerificationHeader', () => {
  beforeEach(() => {
    useProfileStore.setState({ profile });
  });

  it('names the certificate for screen readers', () => {
    render(<VerificationHeader isWarning={false} />);

    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Integrity certificate');
    expect(screen.getByRole('heading').id).toBe('verification-title');
  });

  it('shows the profile with avatar and lookup code', () => {
    render(<VerificationHeader isWarning={false} />);

    expect(screen.getByText('The integrity proven for')).toBeTruthy();
    expect(screen.getByText('Rose Gardener')).toBeTruthy();
    expect(screen.getByText('ABCDEFGHJKMNPQRS')).toBeTruthy();
    expect(document.querySelector('img')?.getAttribute('src')).toBe(profile.avatar?.url);
  });

  it('reveals and hides the bio from the avatar button', async () => {
    render(<VerificationHeader isWarning={false} />);
    const button = screen.getByRole('button', { name: 'Show profile bio for Rose Gardener' });
    expect(document.querySelector('blockquote')?.getAttribute('aria-hidden')).toBe('true');

    await act(async () => fireEvent.click(button));

    expect(button.getAttribute('aria-label')).toBe('Hide profile bio for Rose Gardener');
    expect(document.querySelector('blockquote')?.getAttribute('aria-hidden')).toBe('false');
  });

  it('has no bio button without a bio', () => {
    useProfileStore.setState({ profile: { ...profile, bio: undefined } as ProfileOwnerResponse });

    render(<VerificationHeader isWarning={false} />);

    expect(screen.queryByRole('button')).toBeNull();
    expect(document.querySelector('blockquote')).toBeNull();
  });

  it('shows only a placeholder avatar without a set-up profile', () => {
    useProfileStore.setState({ profile: null });

    render(<VerificationHeader isWarning={false} />);

    expect(screen.queryByText('The integrity proven for')).toBeNull();
    expect(document.querySelector('img')).toBeNull();
  });

  it('shows the certificate badge only without a warning', () => {
    const { rerender } = render(<VerificationHeader isWarning={false} />);
    expect(document.querySelector('[data-icon="certificateLarge"]')).not.toBeNull();

    rerender(<VerificationHeader isWarning />);
    expect(document.querySelector('[data-icon="certificateLarge"]')).toBeNull();
  });
});
