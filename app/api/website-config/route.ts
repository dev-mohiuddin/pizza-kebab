import { NextResponse } from "next/server";

import { getErrorMessage } from "@/lib/api/get-error-message";
import { baseUrl, getApiHeaders } from "@/lib/https";

export async function GET() {
  const restaurantId = process.env.NEXT_PUBLIC_RESTAURANT_ID || process.env.RESTAURANT_ID || '1';
  const apiUrl = `${baseUrl}/api/online-order/restaurant/${restaurantId}/website-config`;
  const response = await fetch(apiUrl, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      ...getApiHeaders(),
    },
    next: { revalidate: 300 },
  });

  if (!response.ok) {
    const message = await getErrorMessage(response);
    return NextResponse.json(
      {
        status: "failure",
        message,
      },
      { status: response.status },
    );
  }

  const data = await response.json();
  return NextResponse.json(data, { status: response.status });
}
