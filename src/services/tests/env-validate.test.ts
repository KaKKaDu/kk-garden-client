import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { chalkFake, createSpinner } from './console-fakes';

const loadEnvConfig = jest.fn<(dir: string, dev: boolean) => void>();
const { spinner, ora } = createSpinner();

jest.unstable_mockModule('@next/env', () => ({ loadEnvConfig }));
jest.unstable_mockModule('chalk', () => ({ default: chalkFake }));
jest.unstable_mockModule('ora', () => ({ default: ora }));

const keys = ['NEXT_PUBLIC_API_BASE_URL', 'NEXT_PUBLIC_SITE_URL'] as const;
const saved = Object.fromEntries(keys.map((key) => [key, process.env[key]]));
const savedArgv = process.argv;

// The script runs when it is imported, so each test imports a fresh copy.
const runScript = async (): Promise<void> => {
  jest.resetModules();
  await import('../../../scripts/env-validate');
};
const setEnv = (api: string | undefined, site: string | undefined): void => {
  for (const [key, value] of [
    [keys[0], api],
    [keys[1], site],
  ] as const) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
};

describe('scripts/env-validate', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    process.exitCode = undefined;
    process.argv = ['node', 'env-validate.ts'];
    setEnv('https://api.example.com', 'https://example.com');
    jest.spyOn(console, 'log').mockImplementation(() => undefined);
  });

  afterEach(() => {
    process.exitCode = undefined;
    process.argv = savedArgv;
    setEnv(saved[keys[0]], saved[keys[1]]);
    jest.restoreAllMocks();
  });

  it('loads the env files of the current folder', async () => {
    await runScript();

    expect(loadEnvConfig).toHaveBeenCalledWith(process.cwd(), false);
  });

  it('loads the development env files with --dev', async () => {
    process.argv = ['node', 'env-validate.ts', '--dev'];

    await runScript();

    expect(loadEnvConfig).toHaveBeenCalledWith(process.cwd(), true);
  });

  it('passes valid variables', async () => {
    await runScript();

    expect(spinner.succeed).toHaveBeenCalledWith('Environment variables are valid');
    expect(console.log).toHaveBeenCalledWith('\nEnvironment is properly configured\n');
    expect(process.exitCode).toBeUndefined();
  });

  it('fails on a missing or wrong variable', async () => {
    setEnv('https://api.example.com/api', undefined);

    await runScript();

    expect(spinner.fail).toHaveBeenCalledWith('Environment validation failed');
    expect(console.log).toHaveBeenCalledWith('\nPlease fix the environment variables\n');
    expect(process.exitCode).toBe(1);
  });

  it('fails when the env files cannot be loaded', async () => {
    loadEnvConfig.mockImplementationOnce(() => {
      throw new Error('cannot read env');
    });

    await runScript();

    expect(console.log).toHaveBeenCalledWith('cannot read env');
    expect(process.exitCode).toBe(1);
  });
});
