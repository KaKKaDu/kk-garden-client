/** @jest-environment jsdom */
import { describe, expect, it, jest } from '@jest/globals';
import { render, screen } from '@testing-library/react';

jest.unstable_mockModule('@/components/header/ProjectStyleMenuIcon/ProjectStyleMenuIcon', () => ({
  ProjectStyleMenuIcon: ({ name }: { name: string }) => <i data-icon={name} />,
}));

const { HallOfGloryRedirect } =
  await import('@/components/gift-payment/PresentView/HallOfGloryRedirect/HallOfGloryRedirect');

describe('HallOfGloryRedirect', () => {
  it('links to the Hall of Glory', () => {
    render(<HallOfGloryRedirect />);

    expect(screen.getByRole('link', { name: 'Visit the Hall of Glory' }).getAttribute('href')).toBe(
      '/present/hall-of-glory',
    );
  });

  it('shows the trophy icon', () => {
    render(<HallOfGloryRedirect />);

    expect(screen.getByRole('link').querySelector('i')?.getAttribute('data-icon')).toBe('trophy');
  });
});
