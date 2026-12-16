import { NextRequest, NextResponse } from "next/server";

import { appendNestedQuery } from "@/lib/api/build-query";
import { baseUrl, getApiHeaders } from "@/lib/https";

async function proxyDeliveryCharge(payload: {
  postcode?: string | null;
  order_total?: string | number | null;
  items?: any[];
}) {
  try {
    const postcode = payload.postcode;
    const orderTotal = payload.order_total;

    if (!postcode) {
      return NextResponse.json(
        {
          status: "failure",
          message: "Missing postcode",
        },
        { status: 400 },
      );
    }

    if (orderTotal === undefined || orderTotal === null || orderTotal === "") {
      return NextResponse.json(
        {
          status: "failure",
          message: "Missing order_total",
        },
        { status: 400 },
      );
    }

    const restaurantId = process.env.NEXT_PUBLIC_RESTAURANT_ID || "1";
    const normalizedPostcode = String(postcode)
      .trim()
      .toUpperCase()
      .replace(/\s+/g, "");
    const normalizedOrderTotal = Number(orderTotal).toFixed(2);

    const queryParams = new URLSearchParams({
      postcode: normalizedPostcode,
      order_total: normalizedOrderTotal,
    });

    // Backend is GET-only and expects PHP array query params for items
    if (Array.isArray(payload.items)) {
      appendNestedQuery(queryParams, "items", payload.items);
    }

    const apiUrl = `${baseUrl}/api/online-order/restaurant/${restaurantId}/delivery/charge?${queryParams}`;

    const response = await fetch(apiUrl, {
      method: "GET",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        ...getApiHeaders(),
      },
      cache: "no-store",
    });

    const responseText = await response.text();
    let data: any = null;
    if (responseText) {
      try {
        data = JSON.parse(responseText);
      } catch {
        data = null;
      }
    }

    if (!response.ok) {
      const message =
        data?.message ||
        data?.error ||
        `API Error: ${response.status} ${response.statusText}`;

      return NextResponse.json(
        {
          status: "failure",
          message,
          ...(data?.errors ? { errors: data.errors } : {}),
          ...(data?.data ? { data: data.data } : {}),
        },
        { status: response.status },
      );
    }

    return NextResponse.json(
      data ?? { status: "failure", message: "Empty upstream response" },
      { status: response.status },
    );
  } catch (error: any) {
    return NextResponse.json(
      {
        status: "failure",
        message: error?.message || "Failed to fetch delivery charge",
      },
      { status: 500 },
    );
  }
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  let items: any = undefined;
  const rawItems = searchParams.get("items");
  if (rawItems) {
    try {
      items = JSON.parse(rawItems);
    } catch {
      items = undefined;
    }
  }

  return proxyDeliveryCharge({
    postcode: searchParams.get("postcode"),
    order_total: searchParams.get("order_total"),
    ...(Array.isArray(items) ? { items } : {}),
  });
}

export async function POST(req: NextRequest) {
  try {
    const payload = await req.json();
    return proxyDeliveryCharge(payload);
  } catch (error: any) {
    return NextResponse.json(
      {
        status: "failure",
        message: error?.message || "Invalid request body",
      },
      { status: 400 },
    );
  }
}
