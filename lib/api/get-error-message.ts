export const getErrorMessage = async (response: Response) => {
  let message = `API Error: ${response.status} ${response.statusText}`;

  try {
    const data = await response.json();
    if (data?.message) message = data.message;
    else if (data?.error) message = data.error;
  } catch (_) {
    // ignore parse errors
  }

  return message;
};
