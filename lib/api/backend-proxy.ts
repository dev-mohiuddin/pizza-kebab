import { NextResponse } from "next/server";

import { appendNestedQuery } from "@/lib/api/build-query";
import { baseUrl, getApiHeaders } from "@/lib/https";

const backendHeaders = () => ({
  Accept: "application/json",
  "Content-Type": "application/json",
  ...getApiHeaders(),
});

export function buildQuoteQuery(
  fields: Record<string, unknown>,
  items?: unknown,
) {
  const params = new URLSearchParams();

  Object.entries(fields).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") return;
    if (typeof value === "object") return;
    params.set(key, String(value));
  });

  if (Array.isArray(items)) {
    appendNestedQuery(params, "items", items);
  }

  return params.toString();
}

async function readBackendJson(response: Response) {
  const text = await response.text();
  if (!text) return null;

  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

export async function proxyQuoteRequest(
  path: string,
  payload: Record<string, unknown>,
  query: string,
  fallbackMessage: string,
) {
  try {
    const restaurantId = process.env.NEXT_PUBLIC_RESTAURANT_ID || "1";
    const url = `${baseUrl}/api/online-order/restaurant/${restaurantId}${path}`;
    const postResponse = await fetch(url, {
      method: "POST",
      headers: backendHeaders(),
      body: JSON.stringify(payload),
      cache: "no-store",
    });

    // Keep GET fallback until every backend route accepts POST.
    const response =
      postResponse.status === 405
        ? await fetch(`${url}?${query}`, {
            method: "GET",
            headers: backendHeaders(),
            cache: "no-store",
          })
        : postResponse;

    const data = await readBackendJson(response);

    if (!response.ok) {
      return NextResponse.json(
        {
          status: "failure",
          message:
            data?.message ||
            data?.error ||
            `API Error: ${response.status} ${response.statusText}`,
          ...(data?.errors ? { errors: data.errors } : {}),
          ...(data?.data ? { data: data.data } : {}),
        },
        { status: response.status },
      );
    }

    return NextResponse.json(
      data ?? { status: "failure", message: "Empty upstream response" },
      { status: response.status },
    );
  } catch (error: any) {
    return NextResponse.json(
      {
        status: "failure",
        message: error?.message || fallbackMessage,
      },
      { status: 500 },
    );
  }
}
