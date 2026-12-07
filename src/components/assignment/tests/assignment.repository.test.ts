import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { AppError } from '@kk-garden/shared/errors';
import { AssignmentRepository } from '@/services/assignment/assignment.repository';
import { batch } from './assignment-fixtures';

type UrlResult = { success: boolean; data?: string; errors?: AppError[] };
const getUrl = jest.fn<(path: string) => UrlResult>((path) => ({
  success: true,
  data: `https://api.garden.test${path}`,
}));
const fetchMock = jest.fn<typeof fetch>();
const respond = (body: unknown, status = 200) =>
  fetchMock.mockResolvedValue(
    new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } }),
  );
const repository = new AssignmentRepository({ getUrl } as never);
const emptyBatch = batch([]);
const messageOf = (result: { success: boolean; errors?: Error[] }) =>
  result.success ? null : result.errors?.[0].message;

describe('AssignmentRepository', () => {
  const realFetch = globalThis.fetch;

  beforeEach(() => {
    jest.clearAllMocks();
    globalThis.fetch = fetchMock;
  });

  afterEach(() => {
    globalThis.fetch = realFetch;
  });

  it('asks for a first batch with only the count', async () => {
    respond(emptyBatch);

    expect(await repository.generateBatch(3, null)).toEqual({ success: true, data: emptyBatch });
    expect(getUrl).toHaveBeenCalledWith('/generate?count=3');
    expect(fetchMock.mock.calls[0][1]).toEqual({
      method: 'GET',
      credentials: 'include',
      cache: 'no-store',
    });
  });

  it('adds the pending id to later batches', async () => {
    respond(emptyBatch);

    await repository.generateBatch(3, 'pending 1');

    expect(getUrl).toHaveBeenCalledWith('/generate?count=3&pendingId=pending+1');
  });

  it('refuses a count outside 1 to 10 without a request', async () => {
    expect((await repository.generateBatch(11, null)).success).toBe(false);
    expect((await repository.generateBatch(0, null)).success).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('posts the selection as JSON', async () => {
    respond({ success: true });

    const result = await repository.assignSelection({ visualisationId: 'a', pendingId: 'p' });

    expect(result).toEqual({ success: true, data: { success: true } });
    expect(fetchMock.mock.calls[0]).toEqual([
      'https://api.garden.test/assign',
      expect.objectContaining({ method: 'POST', body: '{"visualisationId":"a","pendingId":"p"}' }),
    ]);
  });

  it('refuses a selection with extra or empty fields without a request', async () => {
    expect((await repository.assignSelection({ visualisationId: '' })).success).toBe(false);
    expect(
      (await repository.assignSelection({ visualisationId: 'a', userId: 'u' } as never)).success,
    ).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('uses the server error message, or a status message without one', async () => {
    respond({ statusCode: 429, message: 'Too many generations' }, 429);
    expect(messageOf(await repository.generateBatch(3, null))).toBe('Too many generations');

    fetchMock.mockResolvedValue(new Response('oops', { status: 500 }));
    expect(messageOf(await repository.generateBatch(3, null))).toBe(
      'The assignment request failed (500).',
    );
  });

  it('fails on URL errors and schema mismatches', async () => {
    getUrl.mockReturnValueOnce({ success: true });
    expect(messageOf(await repository.generateBatch(3, null))).toBe(
      'Assignment URL resolution returned no data.',
    );

    respond({ generations: [] });
    expect((await repository.generateBatch(3, null)).success).toBe(false);
  });
});
