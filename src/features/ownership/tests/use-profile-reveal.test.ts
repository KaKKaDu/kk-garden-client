/** @jest-environment jsdom */
import { describe, expect, it } from '@jest/globals';
import { act, renderHook } from '@testing-library/react';
import type { FocusEvent } from 'react';
import { useProfileReveal } from '@/hooks/use-profile-reveal/use-profile-reveal';

const blurEvent = (container: HTMLElement, next: Element | null) =>
  ({ currentTarget: container, relatedTarget: next }) as unknown as FocusEvent<HTMLElement>;

describe('useProfileReveal', () => {
  it('starts hidden', () => {
    expect(renderHook(() => useProfileReveal()).result.current.isRevealed).toBe(false);
  });

  it('reveals while the pointer is over the profile', () => {
    const { result } = renderHook(() => useProfileReveal());

    act(() => result.current.handlePointerEnter());
    expect(result.current.isRevealed).toBe(true);
    act(() => result.current.handlePointerLeave());
    expect(result.current.isRevealed).toBe(false);
  });

  it('reveals while focused and hides when focus leaves', () => {
    const container = document.createElement('div');
    const { result } = renderHook(() => useProfileReveal());

    act(() => result.current.handleFocus());
    expect(result.current.isRevealed).toBe(true);
    act(() => result.current.handleBlur(blurEvent(container, document.body)));
    expect(result.current.isRevealed).toBe(false);
  });

  it('stays revealed when focus moves inside the profile', () => {
    const container = document.createElement('div');
    const inner = container.appendChild(document.createElement('button'));
    const { result } = renderHook(() => useProfileReveal());

    act(() => result.current.handleFocus());
    act(() => result.current.handleBlur(blurEvent(container, inner)));

    expect(result.current.isRevealed).toBe(true);
  });

  it('pins and unpins with a toggle, whatever the pointer does', () => {
    const { result } = renderHook(() => useProfileReveal());

    act(() => result.current.handleToggle());
    act(() => result.current.handlePointerEnter());
    act(() => result.current.handlePointerLeave());
    expect(result.current.isRevealed).toBe(true);

    act(() => result.current.handleToggle());
    expect(result.current.isRevealed).toBe(false);
  });

  it('keeps the same result while nothing changes', () => {
    const { result, rerender } = renderHook(() => useProfileReveal());
    const first = result.current;

    rerender();

    expect(result.current).toBe(first);
  });
});
