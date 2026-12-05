'use client';

import type { Nullable } from '@kk-garden/shared/types';
import type { MouseEvent, PointerEvent } from 'react';
import { useCallback, useEffect, useMemo, useRef } from 'react';

type TouchLongPressOptions = {
  delayMs: number;
  holdOpenMs: number;
  onLongPress: () => void;
  onRelease: () => void;
};

export type TouchLongPressHandlers = {
  onClickCapture: (event: MouseEvent<HTMLElement>) => void;
  onContextMenu: (event: MouseEvent<HTMLElement>) => void;
  onPointerCancel: () => void;
  onPointerDown: (event: PointerEvent<HTMLElement>) => void;
  onPointerLeave: () => void;
  onPointerUp: () => void;
};

export const useTouchLongPress = ({
  delayMs,
  holdOpenMs,
  onLongPress,
  onRelease,
}: TouchLongPressOptions): TouchLongPressHandlers => {
  const pressTimerRef = useRef<Nullable<number>>(null);
  const releaseTimerRef = useRef<Nullable<number>>(null);
  const isLongPressRef = useRef<boolean>(false);

  const clearPressTimer = useCallback((): void => {
    if (pressTimerRef.current !== null) {
      window.clearTimeout(pressTimerRef.current);
      pressTimerRef.current = null;
    }
  }, []);
  const clearReleaseTimer = useCallback((): void => {
    if (releaseTimerRef.current !== null) {
      window.clearTimeout(releaseTimerRef.current);
      releaseTimerRef.current = null;
    }
  }, []);

  const onPointerDown = useCallback(
    (event: PointerEvent<HTMLElement>): void => {
      if (event.pointerType !== 'touch') {
        return;
      }

      isLongPressRef.current = false;
      clearPressTimer();
      clearReleaseTimer();
      pressTimerRef.current = window.setTimeout((): void => {
        pressTimerRef.current = null;
        isLongPressRef.current = true;
        onLongPress();
      }, delayMs);
    },
    [clearPressTimer, clearReleaseTimer, delayMs, onLongPress],
  );
  const endPress = useCallback((): void => {
    clearPressTimer();
    if (isLongPressRef.current) {
      clearReleaseTimer();
      releaseTimerRef.current = window.setTimeout((): void => {
        releaseTimerRef.current = null;
        onRelease();
      }, holdOpenMs);
    }
  }, [clearPressTimer, clearReleaseTimer, holdOpenMs, onRelease]);
  const onClickCapture = useCallback((event: MouseEvent<HTMLElement>): void => {
    if (isLongPressRef.current) {
      isLongPressRef.current = false;
      event.preventDefault();
      event.stopPropagation();
    }
  }, []);
  const onContextMenu = useCallback((event: MouseEvent<HTMLElement>): void => {
    const isPressing: boolean = pressTimerRef.current !== null || isLongPressRef.current;
    if (isPressing) {
      event.preventDefault();
    }
  }, []);

  useEffect(
    (): (() => void) => (): void => {
      clearPressTimer();
      clearReleaseTimer();
    },
    [clearPressTimer, clearReleaseTimer],
  );

  return useMemo(
    (): TouchLongPressHandlers => ({
      onClickCapture,
      onContextMenu,
      onPointerCancel: endPress,
      onPointerDown,
      onPointerLeave: endPress,
      onPointerUp: endPress,
    }),
    [endPress, onClickCapture, onContextMenu, onPointerDown],
  );
};
