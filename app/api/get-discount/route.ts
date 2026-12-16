import { NextRequest, NextResponse } from "next/server";

import { appendNestedQuery } from "@/lib/api/build-query";
import { baseUrl, getApiHeaders } from "@/lib/https";

const OPTIONAL_KEYS = [
  "delivery_fee",
  "service_charge",
  "total_vat",
  "vat_type",
  "delivery_total",
  "distance_miles",
  "postcode",
] as const;

async function proxyDiscount(payload: Record<string, any>) {
  try {
    const queryParamsObj = new URLSearchParams({
      loyalty_discount_code: (payload.loyalty_discount_code || "")
        .toString()
        .trim(),
      order_types: payload.order_types || "",
      sub_total: payload.sub_total?.toString() || "",
    });

    for (const key of OPTIONAL_KEYS) {
      const val = payload[key];
      if (val !== undefined && val !== null && val !== "") {
        queryParamsObj.set(key, val.toString());
      }
    }

    // Backend is GET-only and expects PHP array query params for items
    if (Array.isArray(payload.items)) {
      appendNestedQuery(queryParamsObj, "items", payload.items);
    }

    const queryParams = queryParamsObj.toString();
    const restaurantId = process.env.NEXT_PUBLIC_RESTAURANT_ID || "1";
    const apiUrl = `${baseUrl}/api/online-order/restaurant/${restaurantId}/calculation_loyalty_discount?${queryParams}`;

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
        message: error?.message || "Failed to calculate discount",
      },
      { status: 500 },
    );
  }
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const payload: Record<string, any> = {
    loyalty_discount_code: searchParams.get("loyalty_discount_code") || "",
    order_types: searchParams.get("order_types") || "",
    sub_total: searchParams.get("sub_total") || "",
  };

  for (const key of OPTIONAL_KEYS) {
    const val = searchParams.get(key);
    if (val !== null && val !== "") {
      payload[key] = val;
    }
  }

  const rawItems = searchParams.get("items");
  if (rawItems) {
    try {
      const parsed = JSON.parse(rawItems);
      if (Array.isArray(parsed)) payload.items = parsed;
    } catch {
      // ignore invalid items JSON on GET
    }
  }

  return proxyDiscount(payload);
}

export async function POST(req: NextRequest) {
  try {
    const payload = await req.json();
    return proxyDiscount(payload);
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
