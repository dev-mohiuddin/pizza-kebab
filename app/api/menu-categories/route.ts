import { NextRequest, NextResponse } from "next/server";

import { getErrorMessage } from "@/lib/api/get-error-message";
import { baseUrl, getApiHeaders } from "@/lib/https";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const reservationId = searchParams.get("reservation_id");
  const reservationKey = searchParams.get("key");

  const query = new URLSearchParams();
  query.set("type", reservationId ? "reservation" : "online");
  if (reservationId && reservationKey) {
    query.set("reservation_id", reservationId);
    query.set("key", reservationKey);
  }
  const apiUrl = `${baseUrl}/api/online-order/menu-items?${query.toString()}`;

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
          data: { menuItems: [] }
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
          data: { menuItems: [] }
        },
        { status: 504 }
      );
    }

    return NextResponse.json(
      {
        status: "failure",
        message: error?.message || "Unknown error occurred",
        data: { menuItems: [] }
      },
      { status: 500 }
    );
  }
}
