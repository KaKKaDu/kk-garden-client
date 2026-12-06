export const readJsonResponseBody = async (response: Response): Promise<unknown> => {
  const contentType: string = response.headers.get('content-type') ?? '';

  if (!contentType.includes('application/json')) {
    return null;
  }

  try {
    return await response.json();
  } catch {
    return null;
  }
};
