import { jest } from '@jest/globals';

// Plain stand-ins for chalk and ora, so script output stays readable in tests.
const paint = Object.assign((text: string): string => text, {
  bold: (text: string): string => text,
});

export const chalkFake = { green: paint, red: paint, blue: paint };

export const createSpinner = () => {
  const spinner = {
    succeed: jest.fn<(text: string) => void>(),
    fail: jest.fn<(text: string) => void>(),
  };
  const ora = jest.fn((label: string) => ({ label, start: () => spinner }));
  return { spinner, ora };
};
