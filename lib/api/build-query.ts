/**
 * Flatten nested objects/arrays into PHP-style query pairs
 * e.g. items[0][add_ons][0][canceled]=0
 * so Laravel can validate `items` as an array on GET endpoints.
 */
export function appendNestedQuery(
  params: URLSearchParams,
  prefix: string,
  value: unknown,
) {
  if (value === undefined || value === null) return;

  if (Array.isArray(value)) {
    value.forEach((item, index) => {
      appendNestedQuery(params, `${prefix}[${index}]`, item);
    });
    return;
  }

  if (typeof value === "object") {
    Object.entries(value as Record<string, unknown>).forEach(([key, nested]) => {
      appendNestedQuery(params, `${prefix}[${key}]`, nested);
    });
    return;
  }

  if (typeof value === "boolean") {
    params.append(prefix, value ? "1" : "0");
    return;
  }

  params.append(prefix, String(value));
}

export async function readResponseJson<T = any>(
  response: Response,
): Promise<T> {
  const text = await response.text();
  if (!text) {
    return {
      status: "failure",
      message: `Empty response (${response.status})`,
    } as T;
  }

  try {
    return JSON.parse(text) as T;
  } catch {
    return {
      status: "failure",
      message: `Invalid JSON response (${response.status})`,
    } as T;
  }
}
