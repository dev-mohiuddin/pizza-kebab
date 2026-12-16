import { NextRequest, NextResponse } from "next/server";

import { getErrorMessage } from "@/lib/api/get-error-message";
import { baseUrl, getApiHeaders } from "@/lib/https";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const { searchParams } = new URL(req.url);
  const key = searchParams.get("key");

  const restaurantId = process.env.NEXT_PUBLIC_RESTAURANT_ID || "1";
  const apiUrl = `${baseUrl}/api/online-order/restaurant/${restaurantId}/reservations/${id}${key ? `?key=${key}` : ""}`;

  if (process.env.NODE_ENV !== "production") {
    // console.log("[DEBUG] Fetching reservation details from:", apiUrl);
  }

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
        },
        { status: response.status }
      );
    }

    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error: any) {
    if (error?.name === "AbortError") {
      return NextResponse.json(
        {
          status: "failure",
          message: "Request timeout - external API server took too long to respond",
        },
        { status: 504 }
      );
    }

    return NextResponse.json(
      {
        status: "failure",
        message: error?.message || "Failed to fetch reservation details",
      },
      { status: 500 }
    );
  }
}
