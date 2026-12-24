import { NextResponse } from "next/server";

import { baseUrl, getApiHeaders } from "@/lib/https";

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
  fallbackMessage: string,
) {
  try {
    const restaurantId = process.env.NEXT_PUBLIC_RESTAURANT_ID || "1";
    const url = `${baseUrl}/api/online-order/restaurant/${restaurantId}${path}`;
    const response = await fetch(url, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        ...getApiHeaders(),
      },
      body: JSON.stringify(payload),
      cache: "no-store",
    });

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
