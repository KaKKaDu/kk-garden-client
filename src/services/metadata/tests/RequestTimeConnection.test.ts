import { beforeEach, describe, expect, it, jest } from '@jest/globals';

const connection = jest.fn<() => Promise<void>>(async () => undefined);
jest.unstable_mockModule('next/server', () => ({ connection }));

const { RequestTimeConnection } =
  await import('@/components/metadata/RequestTimeMarker/RequestTimeConnection');

describe('RequestTimeConnection', () => {
  beforeEach(() => {
    connection.mockClear();
  });

  it('waits for the request connection', async () => {
    await RequestTimeConnection();

    expect(connection).toHaveBeenCalledTimes(1);
  });

  it('renders nothing', async () => {
    expect(await RequestTimeConnection()).toBeNull();
  });

  it('passes a connection error on', async () => {
    connection.mockRejectedValueOnce(new Error('prerender'));

    await expect(RequestTimeConnection()).rejects.toThrow('prerender');
  });
});
