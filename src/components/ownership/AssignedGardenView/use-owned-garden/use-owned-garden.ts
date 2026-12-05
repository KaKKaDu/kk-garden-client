'use client';

import { handleError, type SuccessDataAny } from '@kk-garden/shared/errors';
import type { GenerateRootResponse } from '@kk-garden/shared/schemas';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getLoggerService } from '@/services/logger/logger.container';
import { getOwnedGardenService } from '@/services/owned-garden/owned-garden.container';
import { getResultData } from '@/utils/result-data.utils';
import { ownedGardenHookTexts as texts } from './texts';

type OwnedGardenVisualisation = GenerateRootResponse['generations'][number];

type UseOwnedGardenResult = {
  constants: GenerateRootResponse['constants'] | null;
  error: string | null;
  isLoading: boolean;
  garden: OwnedGardenVisualisation | null;
  retry: () => Promise<void>;
};

export const useOwnedGarden = (): UseOwnedGardenResult => {
  const [constants, setConstants] = useState<GenerateRootResponse['constants'] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [garden, setGarden] = useState<OwnedGardenVisualisation | null>(null);
  const isMounted = useRef<boolean>(false);
  const hasStartedInitialRequest = useRef<boolean>(false);

  const loadGarden = useCallback(async (): Promise<void> => {
    setIsLoading(true);
    setError(null);

    try {
      const result: SuccessDataAny<GenerateRootResponse> =
        await getOwnedGardenService().getOwnedGarden();
      const data: GenerateRootResponse = getResultData(result, texts.loadError);

      const ownedVisualisation: OwnedGardenVisualisation | undefined = data.generations[0];
      if (ownedVisualisation === undefined || data.generations.length !== 1) {
        throw new Error(texts.invalidResponse);
      }

      if (isMounted.current) {
        setConstants(data.constants);
        setGarden(ownedVisualisation);
      }
    } catch (loadError: unknown) {
      const failure: SuccessDataAny = handleError(loadError);
      getLoggerService().report('ownership.loadGarden', failure);
      if (isMounted.current) {
        setError(failure.errors[0]?.message ?? texts.loadError);
      }
    } finally {
      if (isMounted.current) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect((): (() => void) => {
    isMounted.current = true;
    if (!hasStartedInitialRequest.current) {
      hasStartedInitialRequest.current = true;
      void loadGarden();
    }

    return (): void => {
      isMounted.current = false;
    };
  }, [loadGarden]);

  return useMemo<UseOwnedGardenResult>(
    () => ({
      constants,
      error,
      isLoading,
      garden,
      retry: loadGarden,
    }),
    [constants, error, garden, isLoading, loadGarden],
  );
};
