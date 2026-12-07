import { AppError } from '@kk-garden/shared/errors';

export const ok = <Data extends object>(data: Data) => ({ success: true as const, data });
export const fail = (message: string, status = 500) => ({
  success: false as const,
  errors: [new AppError({ status, message })],
});

export const jsonResponse = (body: unknown, status = 200): Response =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
