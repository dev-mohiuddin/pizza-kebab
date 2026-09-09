import { NextRequest, NextResponse } from "next/server";

import { getErrorMessage } from "@/lib/api/get-error-message";
import { baseUrl, getApiHeaders } from "@/lib/https";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const postcode = searchParams.get("postcode");
  const orderTotal = searchParams.get("order_total");

  if (!postcode) {
    return NextResponse.json(
      {
        status: "failure",
        message: "Missing postcode",
      },
      { status: 400 },
    );
  }

  if (!orderTotal) {
    return NextResponse.json(
      {
        status: "failure",
        message: "Missing order_total",
      },
      { status: 400 },
    );
  }

  const restaurantId = process.env.RESTAURANT_ID || "1";
  const normalizedPostcode = postcode.trim().toUpperCase().replace(/\s+/g, "");
  const normalizedOrderTotal = Number(orderTotal).toFixed(2);
  const apiUrl = `${baseUrl}/api/online-order/restaurant/${restaurantId}/delivery/charge?postcode=${encodeURIComponent(normalizedPostcode)}&order_total=${encodeURIComponent(normalizedOrderTotal)}`;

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
      { status: response.status },
    );
  }

  const data = await response.json();
  return NextResponse.json(data, { status: response.status });
}
