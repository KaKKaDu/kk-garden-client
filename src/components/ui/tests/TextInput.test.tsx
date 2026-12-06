/** @jest-environment jsdom */
import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react';
import { TextInput } from '@/components/text-input/TextInput/TextInput';
import { textInputClassNames } from '@/components/text-input/TextInput/text-input.styles';

describe('TextInput', () => {
  it('renders the shared input with the text input classes', () => {
    render(<TextInput aria-label="Code" />);
    const input = screen.getByRole('textbox', { name: 'Code' });

    expect(input.getAttribute('data-slot')).toBe('input');
    for (const name of textInputClassNames.input.split(' ')) {
      expect(input.className).toContain(name);
    }
  });

  it('adds a given class', () => {
    render(<TextInput aria-label="Code" className="uppercase" />);

    expect(screen.getByRole('textbox').className).toContain('uppercase');
  });

  it('passes value and onChange through', () => {
    const onChange = jest.fn();
    render(<TextInput aria-label="Code" onChange={onChange} value="ABC" />);

    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'ABCD' } });

    expect((screen.getByRole('textbox') as HTMLInputElement).value).toBe('ABC');
    expect(onChange).toHaveBeenCalledTimes(1);
  });
});
