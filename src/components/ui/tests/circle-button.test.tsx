/** @jest-environment jsdom */
import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react';
import { CircleButton } from '@/components/ui/circle-button';

describe('CircleButton', () => {
  it('renders a round medium button', () => {
    render(<CircleButton aria-label="Open" />);
    const button = screen.getByRole('button', { name: 'Open' });

    expect(button.getAttribute('data-slot')).toBe('circle-button');
    expect(button.className).toContain('rounded-full');
    expect(button.className).toContain('size-14');
  });

  it('is larger with the large size', () => {
    render(<CircleButton aria-label="Open" circleSize="large" />);

    expect(screen.getByRole('button').className).toContain('size-16');
  });

  it('adds a plain class name', () => {
    render(<CircleButton aria-label="Open" className="ring-2" />);

    expect(screen.getByRole('button').className).toContain('ring-2');
  });

  it('calls a class name function with the button state', () => {
    const className = jest.fn((state: { disabled: boolean }) =>
      state.disabled ? 'is-off' : 'is-on',
    );

    render(<CircleButton aria-label="Open" className={className} disabled />);

    expect(className).toHaveBeenCalledWith(expect.objectContaining({ disabled: true }));
    expect(screen.getByRole('button').className).toContain('is-off');
  });

  it('calls onClick', () => {
    const onClick = jest.fn();
    render(<CircleButton aria-label="Open" onClick={onClick} />);

    fireEvent.click(screen.getByRole('button'));

    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
