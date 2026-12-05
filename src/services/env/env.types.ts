import type { SuccessDataAny } from '@kk-garden/shared/errors';

export type EnvValueData = {
  value: string | null;
};

export type EnvValueResult = SuccessDataAny<EnvValueData>;
