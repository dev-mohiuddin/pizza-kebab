import { NextRequest, NextResponse } from "next/server";

import { getErrorMessage } from "@/lib/api/get-error-message";
import { baseUrl, getApiHeaders } from "@/lib/https";

export async function GET(req: NextRequest) {
  const itemId = req.nextUrl.searchParams.get("itemId");
  const reservationId = req.nextUrl.searchParams.get("reservation_id");
  const reservationKey = req.nextUrl.searchParams.get("key");

  if (!itemId) {
    return NextResponse.json(
      { status: "failure", message: "Missing itemId" },
      { status: 400 }
    );
  }

  const restaurantId = process.env.NEXT_PUBLIC_RESTAURANT_ID || process.env.RESTAURANT_ID || '1';
  const apiUrl = `${baseUrl}/api/online-order/restaurant/${restaurantId}/menu_item/${itemId}/essentials`;
  const response = await fetch(apiUrl, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      ...getApiHeaders(),
    },
    cache: "no-store",
  });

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
}
