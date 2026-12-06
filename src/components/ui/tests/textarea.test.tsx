/** @jest-environment jsdom */
import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react';
import { Textarea } from '@/components/ui/textarea';

describe('Textarea', () => {
  it('renders a resizable text area with the shared input look', () => {
    render(<Textarea aria-label="Bio" />);
    const textarea = screen.getByRole('textbox', { name: 'Bio' });

    expect(textarea.tagName).toBe('TEXTAREA');
    expect(textarea.getAttribute('data-slot')).toBe('textarea');
    expect(textarea.className).toContain('resize-y');
  });

  it('adds a given class and lets it win', () => {
    render(<Textarea aria-label="Bio" className="min-h-40" />);
    const classes = screen.getByRole('textbox').className.split(' ');

    expect(classes).toContain('min-h-40');
    expect(classes).not.toContain('min-h-28');
  });

  it('passes typing to onChange', () => {
    const onChange = jest.fn();
    render(<Textarea aria-label="Bio" onChange={onChange} />);

    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'Hello' } });

    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('passes other props on', () => {
    render(<Textarea aria-label="Bio" disabled maxLength={160} />);
    const textarea = screen.getByRole('textbox') as HTMLTextAreaElement;

    expect(textarea.disabled).toBe(true);
    expect(textarea.maxLength).toBe(160);
  });
});
