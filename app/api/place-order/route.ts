import { NextRequest, NextResponse } from "next/server";

import { baseUrl, getApiHeaders } from "@/lib/https";

export async function POST(req: NextRequest) {
  const payload = await req.json();
  const { searchParams } = new URL(req.url);
  const reservationId = searchParams.get("reservation_id");
  const key = searchParams.get("key");

  const restaurantId = process.env.NEXT_PUBLIC_RESTAURANT_ID || '1';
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
      Accept: "application/json",
      "Content-Type": "application/json",
      ...getApiHeaders(),
    },
    body: JSON.stringify(payload),
    cache: "no-store",
  });

  const text = await response.text();
  let data: any = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }

  if (!response.ok || !data) {
    const firstError = data?.errors
      ? Object.values(data.errors).flat()?.[0]
      : null;
    return NextResponse.json(
      {
        status: "failure",
        message:
          data?.message ||
          data?.error ||
          firstError ||
          `API Error: ${response.status} ${response.statusText}`,
        ...(data?.errors ? { errors: data.errors } : {}),
      },
      { status: response.ok ? 502 : response.status },
    );
  }

  return NextResponse.json(data, { status: response.status });
}
