/** @jest-environment jsdom */
import { describe, expect, it } from '@jest/globals';
import { render, screen } from '@testing-library/react';
import { VerificationCheckList } from '@/components/verification/VerificationCheckList/VerificationCheckList';

describe('VerificationCheckList', () => {
  it('lists the checks in the given order under a heading', () => {
    render(
      <VerificationCheckList
        checks={[
          { key: 'userExists', label: 'Account record', point: { status: 'success' } },
          { key: 'ownershipExists', label: 'Garden ownership', point: { status: 'failed' } },
        ]}
      />,
    );

    expect(screen.getByRole('region', { name: 'Verification details' })).toBeTruthy();
    expect(screen.getByRole('heading', { level: 2 }).textContent).toBe('Verification details');
    expect(
      screen.getAllByRole('listitem').map((item) => item.querySelector('summary')?.textContent),
    ).toEqual(['Account recordPassed', 'Garden ownershipFailed']);
  });

  it('renders an empty list without checks', () => {
    render(<VerificationCheckList checks={[]} />);

    expect(screen.queryAllByRole('listitem')).toHaveLength(0);
  });
});
