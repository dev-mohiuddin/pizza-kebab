import { NextRequest, NextResponse } from "next/server";

import { getErrorMessage } from "@/lib/api/get-error-message";
import { baseUrl, getApiHeaders } from "@/lib/https";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const postcode =
    searchParams.get("postcode") || searchParams.get("postcode_input");

  if (!postcode) {
    return NextResponse.json(
      {
        status: "failure",
        message: "Missing postcode",
      },
      { status: 400 }
    );
  }

  const restaurantId =
    searchParams.get("restaurantId") ||
    process.env.NEXT_PUBLIC_RESTAURANT_ID ||
    "1";
  const normalizedPostcode = postcode.trim().toUpperCase().replace(/\s+/g, "");
  const apiUrl = `${baseUrl}/api/online-order/restaurant/${restaurantId}/delivery/availability?postcode=${encodeURIComponent(normalizedPostcode)}&postcode_input=${encodeURIComponent(normalizedPostcode)}`;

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