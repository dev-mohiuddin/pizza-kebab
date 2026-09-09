import { NextRequest, NextResponse } from "next/server";

import { getErrorMessage } from "@/lib/api/get-error-message";
import { baseUrl, getApiHeaders } from "@/lib/https";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const loyalty_discount_code = searchParams.get("loyalty_discount_code");
  const order_types = searchParams.get("order_types");
  const sub_total = searchParams.get("sub_total");

  const queryParams = new URLSearchParams({
    loyalty_discount_code: loyalty_discount_code || "",
    order_types: order_types || "",
    sub_total: sub_total || "",
  }).toString();

  const restaurantId = process.env.NEXT_PUBLIC_RESTAURANT_ID || process.env.RESTAURANT_ID || '1';
  const apiUrl = `${baseUrl}/api/online-order/restaurant/${restaurantId}/calculation_loyalty_discount?${queryParams}`;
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
