/** @jest-environment jsdom */
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, screen } from '@testing-library/react';
import type { GardenProfileResponse, ProfileOwnerResponse } from '@kk-garden/shared/schemas';

jest.unstable_mockModule('@/components/header/ProjectStyleMenuIcon/ProjectStyleMenuIcon', () => ({
  ProjectStyleMenuIcon: () => <i />,
}));

const { useProfileStore } = await import('@/features/profile/store/profile.store');
const { AssignedGardenCertificateHeader } =
  await import('@/components/ownership/AssignedGardenCertificateHeader/AssignedGardenCertificateHeader');

const ownProfile = {
  configured: true,
  displayName: 'Rose Gardener',
  bio: 'Grows tulips.',
  accent: { effectiveHex: '#336633' },
  avatar: { url: 'https://cdn.garden.test/rose.png', expiresAt: '2026-12-08T10:00:00.000Z' },
  lookupCode: 'ABCDEFGHJKMNPQRS',
} as ProfileOwnerResponse;
const otherProfile = {
  displayName: 'Ivy Owner',
  avatar: null,
  lookupCode: 'SRQPNMKJHGFEDCBA',
} as unknown as GardenProfileResponse;

const toggle = () => screen.getByRole('button');

describe('AssignedGardenCertificateHeader', () => {
  beforeEach(() => {
    useProfileStore.setState({ profile: ownProfile });
  });

  it('shows the signed-in profile with avatar and code', () => {
    render(<AssignedGardenCertificateHeader />);

    expect(toggle().textContent).toContain('This garden belongs to');
    expect(toggle().textContent).toContain('Rose Gardener');
    expect(toggle().textContent).toContain('Profile code: ABCDEFGHJKMNPQRS');
    expect(document.querySelector('img')?.getAttribute('src')).toBe(ownProfile.avatar?.url);
  });

  it('uses a default name for a profile that is not set up', () => {
    useProfileStore.setState({
      profile: { configured: false, accent: ownProfile.accent, avatar: null, lookupCode: null },
    });

    render(<AssignedGardenCertificateHeader />);

    expect(toggle().textContent).toContain('your profile');
    expect(toggle().textContent).not.toContain('Profile code');
    expect(document.querySelector('blockquote')).toBeNull();
  });

  it('shows another owner instead of the signed-in profile', () => {
    render(<AssignedGardenCertificateHeader profileOverride={otherProfile} />);

    expect(toggle().textContent).toContain('Ivy Owner');
    expect(toggle().textContent).toContain('SRQPNMKJHGFEDCBA');
    expect(document.querySelector('img')).toBeNull();
    expect(document.querySelector('blockquote')).toBeNull();
  });

  it('keeps the bio hidden until revealed', () => {
    render(<AssignedGardenCertificateHeader />);

    const bio = document.querySelector('blockquote');
    expect(bio?.textContent).toBe('Grows tulips.');
    expect(bio?.getAttribute('aria-hidden')).toBe('true');
    expect(toggle().getAttribute('aria-controls')).toBe('assigned-garden-profile-bio');
    expect(toggle().getAttribute('aria-expanded')).toBe('false');
  });

  it('reveals the bio on click and hides it on a second click', async () => {
    render(<AssignedGardenCertificateHeader />);

    await act(async () => fireEvent.click(toggle()));
    expect(toggle().getAttribute('aria-expanded')).toBe('true');
    expect(document.querySelector('blockquote')?.getAttribute('aria-hidden')).toBe('false');

    await act(async () => fireEvent.click(toggle()));
    expect(toggle().getAttribute('aria-expanded')).toBe('false');
  });

  it('reveals the bio while focused', async () => {
    render(<AssignedGardenCertificateHeader />);

    await act(async () => fireEvent.focus(toggle()));
    expect(toggle().getAttribute('aria-expanded')).toBe('true');

    await act(async () => fireEvent.blur(toggle()));
    expect(toggle().getAttribute('aria-expanded')).toBe('false');
  });
});
