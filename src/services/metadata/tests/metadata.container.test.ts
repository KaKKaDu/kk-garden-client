import { describe, expect, it, jest } from '@jest/globals';

jest.unstable_mockModule('server-only', () => ({}), { virtual: true });

const { getMetadataService } = await import('../metadata.container');
const { MetadataService } = await import('../metadata.service');

describe('getMetadataService', () => {
  it('returns a MetadataService', () => {
    expect(getMetadataService()).toBeInstanceOf(MetadataService);
  });

  it('returns the same instance every time', () => {
    expect(getMetadataService()).toBe(getMetadataService());
  });
});
