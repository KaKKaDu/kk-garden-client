/** @jest-environment jsdom */
import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

// jsdom has no PointerEvent, so fireEvent would drop pointerType without this small stand-in.
class TestPointerEvent extends MouseEvent {
  pointerType: string;
  constructor(type: string, init: PointerEventInit = {}) {
    super(type, init);
    this.pointerType = init.pointerType ?? '';
  }
}
Object.defineProperty(window, 'PointerEvent', { configurable: true, value: TestPointerEvent });

const renderTooltip = (props: { open?: boolean; onOpenChange?: jest.Mock } = {}) =>
  render(
    <TooltipProvider>
      <Tooltip {...props}>
        <TooltipTrigger>Info</TooltipTrigger>
        <TooltipContent className="max-w-40">Helpful text</TooltipContent>
      </Tooltip>
    </TooltipProvider>,
  );
const wait = async (ms: number): Promise<void> => {
  await act(async () => {
    jest.advanceTimersByTime(ms);
  });
};

describe('Tooltip', () => {
  afterEach(() => {
    jest.useRealTimers();
  });

  it('is closed at first', () => {
    renderTooltip();

    expect(screen.queryByText('Helpful text')).toBeNull();
    expect(screen.getByText('Info').getAttribute('data-slot')).toBe('tooltip-trigger');
  });

  it('shows the content above the trigger when opened from outside', () => {
    renderTooltip({ open: true });

    const content = screen.getByText('Helpful text');
    expect(content.getAttribute('data-slot')).toBe('tooltip-content');
    expect(content.getAttribute('data-side')).toBe('top');
    expect(content.className).toContain('max-w-40');
  });

  it('opens after a long touch press and closes a while after release', async () => {
    jest.useFakeTimers();
    renderTooltip();
    const trigger = screen.getByText('Info');

    fireEvent.pointerDown(trigger, { pointerType: 'touch' });
    await wait(500);
    expect(screen.getByText('Helpful text')).toBeTruthy();

    fireEvent.pointerUp(trigger, { pointerType: 'touch' });
    await wait(1500);
    expect(screen.queryByText('Helpful text')).toBeNull();
  });

  it('does not open on a short touch tap', async () => {
    jest.useFakeTimers();
    renderTooltip();
    const trigger = screen.getByText('Info');

    fireEvent.pointerDown(trigger, { pointerType: 'touch' });
    await wait(100);
    fireEvent.pointerUp(trigger, { pointerType: 'touch' });
    await wait(500);

    expect(screen.queryByText('Helpful text')).toBeNull();
  });

  it('reports open changes from the trigger', async () => {
    const onOpenChange = jest.fn();
    renderTooltip({ onOpenChange });

    await act(async () => {
      fireEvent.focus(screen.getByText('Info'));
    });

    expect(onOpenChange.mock.calls[0]?.[0]).toBe(true);
  });
});
