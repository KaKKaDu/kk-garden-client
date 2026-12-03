import { connection } from 'next/server';

export const RequestTimeConnection = async (): Promise<null> => {
  await connection();
  return null;
};
