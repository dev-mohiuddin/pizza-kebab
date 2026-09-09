import { NextRequest, NextResponse } from "next/server";

import { getErrorMessage } from "@/lib/api/get-error-message";
import { baseUrl, getApiHeaders } from "@/lib/https";

export async function POST(req: NextRequest) {
  const payload = await req.json();
  const { searchParams } = new URL(req.url);
  const reservationId = searchParams.get("reservation_id");
  const key = searchParams.get("key");

  const restaurantId = process.env.NEXT_PUBLIC_RESTAURANT_ID || process.env.RESTAURANT_ID || '1';
  let apiUrl = `${baseUrl}/api/online-order/restaurant/${restaurantId}/order`;

  if (payload.source === "smart_qr_code") {
    apiUrl = `${baseUrl}/api/online-order/restaurant/${restaurantId}/smart_qr_code`;
  }

  if (reservationId && key) {
    apiUrl += `?reservation_id=${reservationId}&key=${key}`;
  }
  
  const response = await fetch(apiUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...getApiHeaders(),
    },
    body: JSON.stringify(payload),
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
