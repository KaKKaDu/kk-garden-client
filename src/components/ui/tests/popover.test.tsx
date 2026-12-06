/** @jest-environment jsdom */
import { describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

const renderPopover = (onOpenChange = jest.fn(), contentProps = {}) =>
  render(
    <Popover onOpenChange={onOpenChange}>
      <PopoverTrigger>Open</PopoverTrigger>
      <PopoverContent aria-label="Settings" className="w-80" {...contentProps}>
        Popover body
      </PopoverContent>
    </Popover>,
  );
const open = async (): Promise<void> => {
  await act(async () => {
    fireEvent.click(screen.getByRole('button', { name: 'Open' }));
  });
};

describe('Popover', () => {
  it('keeps the content closed at first', () => {
    renderPopover();

    expect(screen.queryByText('Popover body')).toBeNull();
    expect(screen.getByRole('button').getAttribute('data-slot')).toBe('popover-trigger');
  });

  it('opens the content from the trigger', async () => {
    const onOpenChange = jest.fn();
    renderPopover(onOpenChange);

    await open();

    expect(screen.getByText('Popover body')).toBeTruthy();
    expect(onOpenChange.mock.calls[0][0]).toBe(true);
  });

  it('places the content beside the trigger, aligned to the start, by default', async () => {
    renderPopover();
    await open();

    const content = screen.getByText('Popover body');
    expect(content.getAttribute('data-slot')).toBe('popover-content');
    // jsdom has no layout, so Floating UI may flip the default right side to the left.
    expect(['right', 'left']).toContain(content.getAttribute('data-side'));
    expect(content.getAttribute('data-align')).toBe('start');
  });

  it('accepts another side and keeps a given class', async () => {
    renderPopover(jest.fn(), { side: 'bottom', align: 'center' });
    await open();

    const content = screen.getByText('Popover body');
    expect(content.getAttribute('data-side')).toBe('bottom');
    expect(content.className).toContain('w-80');
  });
});
