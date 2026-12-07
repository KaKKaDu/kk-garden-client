/** @jest-environment jsdom */
import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react';
import { SearchBar } from '@/components/approvals/SearchSection/SearchBar/SearchBar';

const renderBar = (errorMessage: string | null = null, lookupCode = '') => {
  const onLookupCodeChange = jest.fn();
  render(
    <SearchBar
      errorMessage={errorMessage}
      lookupCode={lookupCode}
      onLookupCodeChange={onLookupCodeChange}
    />,
  );
  return { input: screen.getByLabelText('Lookup code') as HTMLInputElement, onLookupCodeChange };
};

describe('SearchBar', () => {
  it('is a labelled search area', () => {
    renderBar();

    expect(screen.getByRole('search', { name: 'Search profiles by lookup code' })).toBeTruthy();
  });

  it('passes typed codes on in upper case', () => {
    const { input, onLookupCodeChange } = renderBar();

    fireEvent.change(input, { target: { value: 'abc2' } });

    expect(onLookupCodeChange).toHaveBeenCalledWith('ABC2');
  });

  it('shows the given code and limits it to 16 characters', () => {
    const { input } = renderBar(null, 'ABCD');

    expect(input.value).toBe('ABCD');
    expect(input.maxLength).toBe(16);
  });

  it('points the field to the help text without an error', () => {
    const { input } = renderBar();

    expect(input.getAttribute('aria-describedby')).toBe('approvals-lookup-code-help');
    expect(input.getAttribute('aria-invalid')).toBe('false');
    expect(
      screen.getByText('Search updates automatically when the code is complete.'),
    ).toBeTruthy();
  });

  it('shows an error instead of the help text', () => {
    const { input } = renderBar('Enter a valid 16-character lookup code.');

    expect(screen.getByRole('alert').textContent).toBe('Enter a valid 16-character lookup code.');
    expect(input.getAttribute('aria-describedby')).toBe('approvals-lookup-code-error');
    expect(input.getAttribute('aria-invalid')).toBe('true');
  });
});
