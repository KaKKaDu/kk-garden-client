/** @jest-environment jsdom */
import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react';
import { Input } from '@/components/ui/input';

describe('Input', () => {
  it('renders a text box with the shared input look', () => {
    render(<Input aria-label="Name" />);
    const input = screen.getByRole('textbox', { name: 'Name' });

    expect(input.getAttribute('data-slot')).toBe('input');
    expect(input.className).toContain('component-input');
  });

  it('adds a given class and lets it win', () => {
    render(<Input aria-label="Name" className="h-8" />);
    const classes = screen.getByRole('textbox').className.split(' ');

    expect(classes).toContain('h-8');
    expect(classes).not.toContain('h-11');
  });

  it('passes typing to onChange', () => {
    const onChange = jest.fn();
    render(<Input aria-label="Name" onChange={onChange} />);

    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'Rose' } });

    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('passes other props on', () => {
    render(<Input aria-invalid aria-label="Email" placeholder="you@example.com" type="email" />);
    const input = screen.getByRole('textbox');

    expect(input.getAttribute('type')).toBe('email');
    expect(input.getAttribute('placeholder')).toBe('you@example.com');
    expect(input.getAttribute('aria-invalid')).toBe('true');
  });
});
