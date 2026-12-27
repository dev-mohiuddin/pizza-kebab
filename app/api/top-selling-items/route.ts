import { NextRequest, NextResponse } from "next/server";

import { getErrorMessage } from "@/lib/api/get-error-message";
import { baseUrl, getApiHeaders } from "@/lib/https";
import { filterMenuItemsForChannel } from "@/lib/utils";

export async function GET(req: NextRequest) {
  const restaurantId =
    req.nextUrl.searchParams.get("restaurantId") ||
    process.env.NEXT_PUBLIC_RESTAURANT_ID ||
    "1";
  const apiUrl = `${baseUrl}/api/online-order/restaurant/${restaurantId}/top-selling-items`;

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000);

    const response = await fetch(apiUrl, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        ...getApiHeaders(),
      },
      cache: "no-store",
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const message = await getErrorMessage(response);
      return NextResponse.json(
        {
          status: "failure",
          message,
          data: { items: [], categories: [] },
        },
        { status: response.status }
      );
    }

    const data = await response.json();
    if (Array.isArray(data?.data?.items)) {
      data.data.items = filterMenuItemsForChannel(data.data.items, "online");
    }
    return NextResponse.json(data, { status: response.status });
  } catch (error: any) {
    if (error?.name === "AbortError") {
      return NextResponse.json(
        {
          status: "failure",
          message: "Request timeout - API server took too long to respond",
          data: { items: [], categories: [] },
        },
        { status: 504 }
      );
    }

    return NextResponse.json(
      {
        status: "failure",
        message: error?.message || "Unknown error occurred",
        data: { items: [], categories: [] },
      },
      { status: 500 }
    );
  }
}