/** @jest-environment jsdom */
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, renderHook } from '@testing-library/react';
import { renderToString } from 'react-dom/server.node';
import { useMediaQuery } from '@/components/header/use-media-query';

type Listener = (event: MediaQueryListEvent) => void;
let matches = false;
const listeners = new Set<Listener>();
const matchMedia = jest.fn((query: string) => ({
  media: query,
  get matches() {
    return matches;
  },
  addEventListener: (_type: string, listener: Listener) => listeners.add(listener),
  removeEventListener: (_type: string, listener: Listener) => listeners.delete(listener),
}));
const change = (next: boolean): void => {
  matches = next;
  act(() => listeners.forEach((listener) => listener({ matches: next } as MediaQueryListEvent)));
};

describe('useMediaQuery', () => {
  beforeEach(() => {
    matches = false;
    listeners.clear();
    matchMedia.mockClear();
    Object.defineProperty(window, 'matchMedia', { configurable: true, value: matchMedia });
  });

  afterEach(() => {
    delete (window as { matchMedia?: unknown }).matchMedia;
  });

  it('returns whether the query matches now', () => {
    matches = true;

    const { result } = renderHook(() => useMediaQuery('(min-width: 768px)'));

    expect(result.current).toBe(true);
    expect(matchMedia).toHaveBeenCalledWith('(min-width: 768px)');
  });

  it('updates when the media query changes', () => {
    const { result } = renderHook(() => useMediaQuery('(min-width: 768px)'));

    change(true);

    expect(result.current).toBe(true);
  });

  it('calls onChange with the new value', () => {
    const onChange = jest.fn();
    renderHook(() => useMediaQuery('(min-width: 768px)', onChange));

    change(true);

    expect(onChange).toHaveBeenCalledWith(true);
  });

  it('stops listening after unmount', () => {
    const { unmount } = renderHook(() => useMediaQuery('(min-width: 768px)'));
    expect(listeners.size).toBe(1);

    unmount();

    expect(listeners.size).toBe(0);
  });

  it('returns null while rendering on the server', () => {
    const Probe = () => <>{String(useMediaQuery('(min-width: 768px)'))}</>;

    expect(renderToString(<Probe />)).toBe('null');
  });
});
