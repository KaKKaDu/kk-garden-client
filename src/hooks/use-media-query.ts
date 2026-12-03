'use client';

import { useCallback, useSyncExternalStore } from 'react';

type MediaQueryChangeHandler = (matches: boolean) => void;

export const useMediaQuery = (
  query: string,
  onChange?: MediaQueryChangeHandler,
): boolean | null => {
  const subscribe = useCallback(
    (notify: () => void): (() => void) => {
      const mediaQuery: MediaQueryList = window.matchMedia(query);
      const handleChange = (event: MediaQueryListEvent): void => {
        onChange?.(event.matches);
        notify();
      };

      mediaQuery.addEventListener('change', handleChange);

      return (): void => mediaQuery.removeEventListener('change', handleChange);
    },
    [onChange, query],
  );
  const getSnapshot = useCallback((): boolean => window.matchMedia(query).matches, [query]);
  const getServerSnapshot = useCallback((): null => null, []);

  return useSyncExternalStore<boolean | null>(subscribe, getSnapshot, getServerSnapshot);
};
