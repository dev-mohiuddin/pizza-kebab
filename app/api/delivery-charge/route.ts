import { NextRequest, NextResponse } from "next/server";

import {
  buildQuoteQuery,
  proxyQuoteRequest,
} from "@/lib/api/backend-proxy";

async function proxyDeliveryCharge(payload: {
  postcode?: string | null;
  order_total?: string | number | null;
  items?: any[];
}) {
  const postcode = payload.postcode;
  const orderTotal = payload.order_total;

  if (!postcode) {
    return NextResponse.json(
      { status: "failure", message: "Missing postcode" },
      { status: 400 },
    );
  }

  if (orderTotal === undefined || orderTotal === null || orderTotal === "") {
    return NextResponse.json(
      { status: "failure", message: "Missing order_total" },
      { status: 400 },
    );
  }

  const normalizedPostcode = String(postcode)
    .trim()
    .toUpperCase()
    .replace(/\s+/g, "");
  const normalizedOrderTotal = Number(orderTotal).toFixed(2);
  const body = {
    ...payload,
    postcode: normalizedPostcode,
    order_total: normalizedOrderTotal,
  };

  return proxyQuoteRequest(
    "/delivery/charge",
    body,
    buildQuoteQuery(
      {
        postcode: normalizedPostcode,
        order_total: normalizedOrderTotal,
      },
      payload.items,
    ),
    "Failed to fetch delivery charge",
  );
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
    return proxyDeliveryCharge(await req.json());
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
