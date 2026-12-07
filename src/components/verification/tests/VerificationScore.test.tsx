/** @jest-environment jsdom */
import { describe, expect, it } from '@jest/globals';
import { render, screen } from '@testing-library/react';
import { VerificationScore } from '@/components/verification/VerificationScore/VerificationScore';

describe('VerificationScore', () => {
  it('shows the score as text and as a progress bar', () => {
    render(<VerificationScore isWarning={false} percentage={100} progressWidth="100%" />);

    const bar = screen.getByRole('progressbar', { name: 'Garden integrity score' });
    expect(screen.getByText('100%')).toBeTruthy();
    expect(bar.getAttribute('aria-valuenow')).toBe('100');
    expect([bar.getAttribute('aria-valuemin'), bar.getAttribute('aria-valuemax')]).toEqual([
      '0',
      '100',
    ]);
  });

  it('sets the bar width', () => {
    render(<VerificationScore isWarning percentage={43} progressWidth="43%" />);

    expect((screen.getByRole('progressbar').firstElementChild as HTMLElement).style.width).toBe(
      '43%',
    );
  });

  it('confirms a passed garden', () => {
    render(<VerificationScore isWarning={false} percentage={100} progressWidth="100%" />);

    expect(screen.getByRole('status').textContent).toBe('This garden passed all integrity checks.');
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('warns about a score below 100', () => {
    render(<VerificationScore isWarning percentage={86} progressWidth="86%" />);

    expect(screen.getByRole('alert').textContent).toContain('Integrity check needs attention');
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('shows a zero score', () => {
    render(<VerificationScore isWarning percentage={0} progressWidth="0%" />);

    expect(screen.getByText('0%')).toBeTruthy();
  });
});
