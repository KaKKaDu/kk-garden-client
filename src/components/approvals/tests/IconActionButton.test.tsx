/** @jest-environment jsdom */
import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react';
import { IconActionButton } from '@/components/approvals/SharingListsTab/IconActionButton/IconActionButton';

type Props = Parameters<typeof IconActionButton>[0];
const renderButton = (props: Partial<Props> = {}) => {
  const onClick = jest.fn();
  render(
    <IconActionButton
      disabled={false}
      icon={<i data-icon="x" />}
      isBusy={false}
      label="Revoke garden access"
      onClick={onClick}
      {...props}
    />,
  );
  return { button: screen.getByRole('button', { name: 'Revoke garden access' }), onClick };
};

describe('IconActionButton', () => {
  it('shows the icon and runs the action', () => {
    const { button, onClick } = renderButton();

    fireEvent.click(button);

    expect(button.querySelector('[data-icon="x"]')).not.toBeNull();
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('shows a spinner instead of the icon while busy', () => {
    const { button } = renderButton({ isBusy: true });

    expect(button.querySelector('[data-icon="x"]')).toBeNull();
    expect(button.querySelector('[aria-hidden="true"]')).not.toBeNull();
  });

  it('marks the button as disabled but keeps it focusable', () => {
    const { button } = renderButton({ disabled: true });

    expect(button.getAttribute('aria-disabled')).toBe('true');
    expect(button.hasAttribute('disabled')).toBe(false);
  });

  it('adds a custom class', () => {
    const { button } = renderButton({ className: 'reload' });

    expect(button.classList.contains('reload')).toBe(true);
  });

  it('is a plain button, not a submit button', () => {
    expect(renderButton().button.getAttribute('type')).toBe('button');
  });
});
