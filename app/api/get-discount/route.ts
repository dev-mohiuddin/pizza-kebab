import { NextRequest, NextResponse } from "next/server";

import {
  buildQuoteQuery,
  proxyQuoteRequest,
} from "@/lib/api/backend-proxy";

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
  const body: Record<string, unknown> = {
    loyalty_discount_code: (payload.loyalty_discount_code || "")
      .toString()
      .trim(),
    order_types: payload.order_types || "",
    sub_total: payload.sub_total?.toString() || "",
  };

  for (const key of OPTIONAL_KEYS) {
    const val = payload[key];
    if (val !== undefined && val !== null && val !== "") {
      body[key] = val.toString();
    }
  }

  if (Array.isArray(payload.items)) {
    body.items = payload.items;
  }

  return proxyQuoteRequest(
    "/calculation_loyalty_discount",
    body,
    buildQuoteQuery(body, payload.items),
    "Failed to calculate discount",
  );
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
    return proxyDiscount(await req.json());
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
