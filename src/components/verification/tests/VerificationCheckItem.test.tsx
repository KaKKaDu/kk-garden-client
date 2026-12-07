/** @jest-environment jsdom */
import { describe, expect, it } from '@jest/globals';
import { render, screen } from '@testing-library/react';
import { VerificationCheckItem } from '@/components/verification/VerificationCheckItem/VerificationCheckItem';

type Status = 'success' | 'failed' | 'blocked';
const renderItem = (status: Status, error?: string) =>
  render(
    <ul>
      <VerificationCheckItem
        check={{ key: 'signatureExists', label: 'Garden signature', point: { status, error } }}
      />
    </ul>,
  );

describe('VerificationCheckItem', () => {
  it.each([
    ['success', 'Passed'],
    ['failed', 'Failed'],
    ['blocked', 'Blocked'],
  ] as const)('labels a %s check as %s', (status, label) => {
    const { container } = renderItem(status);

    expect(container.querySelector('summary')?.textContent).toBe(`Garden signature${label}`);
  });

  it('describes what the check does', () => {
    renderItem('success');

    expect(
      screen.getByText('Confirms that the ownership record points to a stored garden signature.'),
    ).toBeTruthy();
  });

  it('shows the server detail when there is one', () => {
    renderItem('failed', 'Signature not found');

    expect(screen.getByText('Server detail').parentElement?.textContent).toBe(
      'Server detailSignature not found',
    );
  });

  it('has no server detail without one', () => {
    renderItem('failed');

    expect(screen.queryByText('Server detail')).toBeNull();
  });

  it('starts collapsed', () => {
    const { container } = renderItem('success');

    expect(container.querySelector('details')?.open).toBe(false);
  });
});
