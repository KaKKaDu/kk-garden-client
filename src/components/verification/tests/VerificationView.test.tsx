/** @jest-environment jsdom */
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { render, screen } from '@testing-library/react';
import type { VerificationViewModel } from '@/components/verification/VerificationView/verification-view.types';

let view: VerificationViewModel;
type Props = Record<string, unknown>;
const actionProps: Props[] = [];

jest.unstable_mockModule(
  '@/components/verification/VerificationView/use-verification-view/use-verification-view',
  () => ({ useVerificationView: () => view }),
);
jest.unstable_mockModule('@/components/verification/VerificationHeader/VerificationHeader', () => ({
  VerificationHeader: ({ state }: { state: string }) => <header data-state={state} />,
}));
jest.unstable_mockModule('@/components/verification/VerificationScore/VerificationScore', () => ({
  VerificationScore: ({ percentage }: { percentage: number }) => <p>score {percentage}</p>,
}));
jest.unstable_mockModule(
  '@/components/verification/VerificationCheckList/VerificationCheckList',
  () => ({
    VerificationCheckList: ({ checks }: { checks: unknown[] }) => <p>{checks.length} checks</p>,
  }),
);
jest.unstable_mockModule(
  '@/components/verification/VerificationActions/VerificationActions',
  () => ({
    VerificationActions: (props: Props) => {
      actionProps.push(props);
      return <p>actions</p>;
    },
  }),
);

const { VerificationView } =
  await import('@/components/verification/VerificationView/VerificationView');

describe('VerificationView', () => {
  beforeEach(() => {
    actionProps.length = 0;
    view = {
      canRunCheck: true,
      checks: [],
      error: null,
      hasGarden: false,
      hasResponse: false,
      headerState: 'checking',
      isAuthPending: false,
      isChecking: true,
      isRunCheckDisabled: true,
      isWarning: false,
      onRunCheck: jest.fn(),
      percentage: null,
      progressWidth: '0%',
      runButtonText: 'Checking...',
    };
  });

  it('shows only the header and actions before a result', () => {
    render(<VerificationView />);

    expect(screen.getByRole('region', { name: 'Garden integrity results' })).toBeTruthy();
    expect(screen.getByText('actions')).toBeTruthy();
    expect(screen.queryByText(/score|checks/)).toBeNull();
  });

  it('shows the score and the checks after a result', () => {
    view = {
      ...view,
      hasResponse: true,
      hasGarden: true,
      percentage: 100,
      checks: [{}, {}] as never,
    };

    render(<VerificationView />);

    expect(screen.getByText('score 100')).toBeTruthy();
    expect(screen.getByText('2 checks')).toBeTruthy();
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('says when no garden ownership was found', () => {
    view = { ...view, hasResponse: true, percentage: 14, isWarning: true, headerState: 'warning' };

    render(<VerificationView />);

    expect(screen.getByRole('status').textContent).toBe(
      'No garden ownership record was found. Some verification points may be blocked.',
    );
    expect(document.querySelector('header')?.getAttribute('data-state')).toBe('warning');
  });

  it('passes the action state through', () => {
    render(<VerificationView />);

    expect(actionProps[0]).toMatchObject({
      canRunCheck: true,
      isChecking: true,
      isRunCheckDisabled: true,
      runButtonText: 'Checking...',
      onRunCheck: view.onRunCheck,
    });
  });
});
