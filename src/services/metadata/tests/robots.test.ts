import { describe, expect, it, jest } from '@jest/globals';

const rules = { rules: { userAgent: '*', allow: '/' } };
const formRobots = jest.fn(() => rules);
jest.unstable_mockModule('@/services/metadata/metadata.container', () => ({
  getMetadataService: () => ({ formRobots }),
}));

const { default: robots } = await import('@/app/robots');

describe('robots', () => {
  it('returns the robots rules of the metadata service', () => {
    expect(robots()).toBe(rules);
    expect(formRobots).toHaveBeenCalledTimes(1);
  });

  it('asks the service again on every call', () => {
    robots();

    expect(formRobots).toHaveBeenCalledTimes(2);
  });
});
