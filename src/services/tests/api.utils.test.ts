import { describe, expect, it } from '@jest/globals';
import { readJsonResponseBody } from '@/services/api/api.utils';

const response = (body: string, contentType?: string): Response =>
  new Response(body, { headers: contentType ? { 'content-type': contentType } : {} });

describe('readJsonResponseBody', () => {
  it('reads a JSON body', async () => {
    expect(await readJsonResponseBody(response('{"ok":true}', 'application/json'))).toEqual({
      ok: true,
    });
  });

  it('accepts a JSON content type with a charset', async () => {
    expect(
      await readJsonResponseBody(response('[1,2]', 'application/json; charset=utf-8')),
    ).toEqual([1, 2]);
  });

  it('returns null for other content types', async () => {
    expect(await readJsonResponseBody(response('{"ok":true}', 'text/plain'))).toBeNull();
  });

  it('returns null without a content type', async () => {
    expect(await readJsonResponseBody(response('{"ok":true}'))).toBeNull();
  });

  it('returns null for a broken JSON body', async () => {
    expect(await readJsonResponseBody(response('{broken', 'application/json'))).toBeNull();
  });
});
