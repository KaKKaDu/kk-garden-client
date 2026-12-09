import { z } from 'zod';

export const clientPasskeySchema = z.object({
  id: z.string().min(1),
  name: z.string().nullish(),
  createdAt: z.coerce.date(),
});

export const passkeyListSchema = z.array(clientPasskeySchema);

export const renamePasskeyResponseSchema = z.object({
  passkey: clientPasskeySchema,
});

export const deletePasskeyResponseSchema = z.object({
  status: z.boolean(),
});
