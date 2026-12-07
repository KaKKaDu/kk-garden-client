/** @jest-environment jsdom */
import { describe, expect, it } from '@jest/globals';
import { render, screen } from '@testing-library/react';
import { GiftHistoryItem } from '@/components/gift-payment/HallOfGloryView/GiftHistoryItem/GiftHistoryItem';
import { historyItem } from './gift-fixtures';

const renderItem = (fields: Parameters<typeof historyItem>[0] = {}) =>
  render(
    <ul>
      <GiftHistoryItem gift={historyItem(fields)} />
    </ul>,
  );

describe('GiftHistoryItem', () => {
  it('names the recipient', () => {
    renderItem();

    expect(screen.getByRole('article', { name: 'Gifted to: friend@example.com' })).toBeTruthy();
    expect(screen.getByRole('heading').textContent).toBe('friend@example.com');
  });

  it.each([
    ['pending', 'Payment pending'],
    ['paid', 'Paid'],
    ['failed', 'Payment failed'],
    ['refunded', 'Refunded'],
    ['garden_deleted', 'Garden deleted'],
  ] as const)('shows the %s state', (state, text) => {
    renderItem({ state });

    expect(screen.getAllByText(text).length).toBeGreaterThan(0);
  });

  it.each([
    ['not_sent', 'Invitation not sent'],
    ['sent', 'Invitation sent'],
    ['failed', 'Invitation delivery failed'],
    ['not_required', 'No invitation required'],
  ] as const)('shows the %s invitation status', (invitationEmailStatus, text) => {
    renderItem({ invitationEmailStatus });

    expect(screen.getByText(text)).toBeTruthy();
  });

  it('shows the created and paid times with machine-readable dates', () => {
    const { container } = renderItem();

    expect([...container.querySelectorAll('time')].map((time) => time.dateTime)).toEqual([
      '2026-12-01T09:00:00.000Z',
      '2026-12-01T09:05:00.000Z',
    ]);
  });

  it('leaves out the paid time for an unpaid gift', () => {
    const { container } = renderItem({ state: 'pending', paidAt: null });

    expect(container.querySelectorAll('time')).toHaveLength(1);
  });
});
