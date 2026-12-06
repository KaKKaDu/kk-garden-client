'use client';

import { useCallback, useMemo, useState, type FocusEvent } from 'react';

type UseProfileRevealResult = {
  isRevealed: boolean;
  handleBlur: (event: FocusEvent<HTMLElement>) => void;
  handleFocus: () => void;
  handlePointerEnter: () => void;
  handlePointerLeave: () => void;
  handleToggle: () => void;
};

export const useProfileReveal = (): UseProfileRevealResult => {
  const [isPointerOver, setIsPointerOver] = useState<boolean>(false);
  const [isFocused, setIsFocused] = useState<boolean>(false);
  const [isPinned, setIsPinned] = useState<boolean>(false);
  const isRevealed: boolean = useMemo(
    (): boolean => isPointerOver || isFocused || isPinned,
    [isFocused, isPinned, isPointerOver],
  );
  const handlePointerEnter = useCallback((): void => {
    setIsPointerOver(true);
  }, []);
  const handlePointerLeave = useCallback((): void => {
    setIsPointerOver(false);
  }, []);
  const handleFocus = useCallback((): void => {
    setIsFocused(true);
  }, []);
  const handleBlur = useCallback((event: FocusEvent<HTMLElement>): void => {
    if (!event.currentTarget.contains(event.relatedTarget)) {
      setIsFocused(false);
    }
  }, []);
  const handleToggle = useCallback((): void => {
    setIsPinned((wasPinned: boolean): boolean => !wasPinned);
  }, []);

  return useMemo<UseProfileRevealResult>(
    () => ({
      isRevealed,
      handleBlur,
      handleFocus,
      handlePointerEnter,
      handlePointerLeave,
      handleToggle,
    }),
    [handleBlur, handleFocus, handlePointerEnter, handlePointerLeave, handleToggle, isRevealed],
  );
};
