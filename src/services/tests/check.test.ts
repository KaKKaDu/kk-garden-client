import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { chalkFake, createSpinner } from './console-fakes';

const execSync = jest.fn<(command: string, options: object) => void>();
const { spinner, ora } = createSpinner();

jest.unstable_mockModule('node:child_process', () => ({ execSync }));
jest.unstable_mockModule('chalk', () => ({ default: chalkFake }));
jest.unstable_mockModule('ora', () => ({ default: ora }));

// The script runs when it is imported, so each test imports a fresh copy.
const runScript = async (): Promise<void> => {
  jest.resetModules();
  await import('../../../scripts/check');
};

describe('scripts/check', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    process.exitCode = undefined;
    jest.spyOn(console, 'log').mockImplementation(() => undefined);
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  afterEach(() => {
    process.exitCode = undefined;
    jest.restoreAllMocks();
  });

  it('runs Prettier, ESLint and TypeScript in order', async () => {
    await runScript();

    expect(execSync.mock.calls.map(([command]) => command)).toEqual([
      'npm run format:check',
      'npm run lint',
      'npm run typescript',
    ]);
    expect(execSync.mock.calls[0][1]).toEqual({ stdio: 'inherit' });
  });

  it('reports success when every check passes', async () => {
    await runScript();

    expect(spinner.succeed).toHaveBeenCalledTimes(3);
    expect(spinner.succeed).toHaveBeenCalledWith('ESLint passed');
    expect(console.log).toHaveBeenCalledWith('\nAll checks passed\n');
    expect(process.exitCode).toBeUndefined();
  });

  it('keeps running the other checks after one fails', async () => {
    execSync.mockImplementationOnce(() => {
      throw new Error('formatting');
    });

    await runScript();

    expect(execSync).toHaveBeenCalledTimes(3);
    expect(spinner.fail).toHaveBeenCalledWith('Prettier failed');
    expect(console.error).toHaveBeenCalledWith('formatting');
  });

  it('sets exit code 1 when any check fails', async () => {
    execSync.mockImplementation((command) => {
      if (command === 'npm run typescript') throw new Error('types');
    });

    await runScript();

    expect(process.exitCode).toBe(1);
    expect(console.log).not.toHaveBeenCalledWith('\nAll checks passed\n');
  });

  it('prints a thrown value that is not an Error', async () => {
    execSync.mockImplementationOnce(() => {
      throw 'plain failure';
    });

    await runScript();

    expect(console.error).toHaveBeenCalledWith('plain failure');
  });
});
