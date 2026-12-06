/** @jest-environment jsdom */
import { describe, expect, it } from '@jest/globals';
import { render, screen } from '@testing-library/react';
import { UserPreviewCard } from '@/components/user-preview-card/UserPreviewCard/UserPreviewCard';
import { userPreviewCardClassNames as classNames } from '@/components/user-preview-card/UserPreviewCard/user-preview-card.styles';

describe('UserPreviewCard', () => {
  it('shows the name and a fallback icon without an avatar', () => {
    const { container } = render(<UserPreviewCard avatarUrl={null} displayName="Rose" />);

    expect(screen.getByRole('heading', { name: 'Rose' })).toBeTruthy();
    expect(container.querySelector('img')).toBeNull();
    expect(container.querySelector('svg')).not.toBeNull();
  });

  it('shows the avatar image with empty alt text', () => {
    const { container } = render(
      <UserPreviewCard avatarUrl="https://cdn.test/a.webp" displayName="Rose" />,
    );
    const img = container.querySelector('img');

    expect(img?.getAttribute('src')).toBe('https://cdn.test/a.webp');
    expect(img?.getAttribute('alt')).toBe('');
  });

  it('leaves out the optional parts when they are not given', () => {
    const { container } = render(<UserPreviewCard avatarUrl={null} displayName="Rose" />);

    expect(container.querySelector('article')?.children).toHaveLength(1);
  });

  it('shows the action and the relationship indicators', () => {
    render(
      <UserPreviewCard
        action={<button type="button">Remove</button>}
        avatarUrl={null}
        displayName="Rose"
        relationshipIndicators={<span>Mutual</span>}
      />,
    );

    expect(screen.getByRole('button', { name: 'Remove' })).toBeTruthy();
    expect(screen.getByText('Mutual')).toBeTruthy();
  });

  it('marks a pending card and its label', () => {
    const { container } = render(
      <UserPreviewCard
        avatarUrl={null}
        displayName="Rose"
        status="pending"
        statusLabel="Pending"
      />,
    );

    expect(container.querySelector('article')?.className).toContain(classNames.pendingStatus);
    expect(screen.getByText('Pending').className).toContain(classNames.pendingLabel);
  });

  it('uses the approved label style for any status other than pending', () => {
    render(<UserPreviewCard avatarUrl={null} displayName="Rose" statusLabel="Can view" />);

    expect(screen.getByText('Can view').className).toContain(classNames.approvedLabel);
  });
});
