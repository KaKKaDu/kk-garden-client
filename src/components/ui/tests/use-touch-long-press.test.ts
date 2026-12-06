/** @jest-environment jsdom */
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, renderHook } from '@testing-library/react';
import type { MouseEvent, PointerEvent } from 'react';
import { useTouchLongPress } from '@/components/ui/use-touch-long-press';

const onLongPress = jest.fn();
const onRelease = jest.fn();
const renderPress = () =>
  renderHook(() => useTouchLongPress({ delayMs: 500, holdOpenMs: 1500, onLongPress, onRelease }));
const pointer = (pointerType: string) => ({ pointerType }) as PointerEvent<HTMLElement>;
const mouseEvent = () =>
  ({
    preventDefault: jest.fn(),
    stopPropagation: jest.fn(),
  }) as unknown as MouseEvent<HTMLElement> & {
    preventDefault: jest.Mock;
    stopPropagation: jest.Mock;
  };
const wait = (ms: number): void => {
  act(() => {
    jest.advanceTimersByTime(ms);
  });
};

describe('useTouchLongPress', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('starts a long press after the delay of a touch', () => {
    const { result } = renderPress();

    result.current.onPointerDown(pointer('touch'));
    wait(499);
    expect(onLongPress).not.toHaveBeenCalled();
    wait(1);

    expect(onLongPress).toHaveBeenCalledTimes(1);
  });

  it('ignores mouse and pen presses', () => {
    const { result } = renderPress();

    result.current.onPointerDown(pointer('mouse'));
    result.current.onPointerDown(pointer('pen'));
    wait(1000);

    expect(onLongPress).not.toHaveBeenCalled();
  });

  it('cancels a short tap and never releases', () => {
    const { result } = renderPress();

    result.current.onPointerDown(pointer('touch'));
    wait(200);
    result.current.onPointerUp();
    wait(5000);

    expect(onLongPress).not.toHaveBeenCalled();
    expect(onRelease).not.toHaveBeenCalled();
  });

  it('releases a while after the finger lifts', () => {
    const { result } = renderPress();
    result.current.onPointerDown(pointer('touch'));
    wait(500);

    result.current.onPointerUp();
    wait(1499);
    expect(onRelease).not.toHaveBeenCalled();
    wait(1);

    expect(onRelease).toHaveBeenCalledTimes(1);
  });

  it('treats leaving and cancelling like lifting the finger', () => {
    const { result } = renderPress();

    for (const end of [result.current.onPointerLeave, result.current.onPointerCancel]) {
      result.current.onPointerDown(pointer('touch'));
      wait(500);
      end();
      wait(1500);
    }

    expect(onRelease).toHaveBeenCalledTimes(2);
  });

  it('swallows the click that follows a long press, once', () => {
    const { result } = renderPress();
    result.current.onPointerDown(pointer('touch'));
    wait(500);
    const first = mouseEvent();
    const second = mouseEvent();

    result.current.onClickCapture(first);
    result.current.onClickCapture(second);

    expect(first.preventDefault).toHaveBeenCalled();
    expect(first.stopPropagation).toHaveBeenCalled();
    expect(second.preventDefault).not.toHaveBeenCalled();
  });

  it('blocks the context menu only while pressing', () => {
    const { result } = renderPress();
    const idle = mouseEvent();
    const pressing = mouseEvent();

    result.current.onContextMenu(idle);
    result.current.onPointerDown(pointer('touch'));
    result.current.onContextMenu(pressing);

    expect(idle.preventDefault).not.toHaveBeenCalled();
    expect(pressing.preventDefault).toHaveBeenCalled();
  });

  it('clears its timers on unmount', () => {
    const { result, unmount } = renderPress();
    result.current.onPointerDown(pointer('touch'));

    unmount();
    wait(5000);

    expect(onLongPress).not.toHaveBeenCalled();
  });
});
