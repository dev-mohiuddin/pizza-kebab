import { NextRequest, NextResponse } from "next/server";

import { baseUrl, getApiHeaders } from "@/lib/https";

export async function POST(req: NextRequest) {
  const payload = await req.json();
  const restaurantId = process.env.NEXT_PUBLIC_RESTAURANT_ID || process.env.RESTAURANT_ID || "1";
  const apiUrl = `${baseUrl}/api/online-order/restaurant/${restaurantId}/reservations`;

  if (process.env.NODE_ENV !== "production") {
    // console.log("[DEBUG] Proxying to backend API:", apiUrl);
    // console.log("[DEBUG] Payload:", payload);
  }

  const response = await fetch(apiUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      "X-Requested-With": "XMLHttpRequest",
      ...getApiHeaders(),
    },
    body: JSON.stringify(payload),
    cache: "no-store",
    redirect: "manual",
  });

  const contentType = response.headers.get("content-type") || "";
  const location = response.headers.get("location") || "";
  const responseText = await response.text();
  if (process.env.NODE_ENV !== "production") {
    // console.log("[DEBUG] Backend response status:", response.status);
    // console.log("[DEBUG] Backend content-type:", contentType);
    // if (location) console.log("[DEBUG] Backend redirect location:", location);
    if (responseText) {
      // console.log(
      //   "[DEBUG] Backend response body (first 500 chars):",
      //   responseText.slice(0, 500),
      // );
    }
  }

  const tryParseJson = (text: string) => {
    try {
      return JSON.parse(text);
    } catch {
      return null;
    }
  };

  const parsed = responseText ? tryParseJson(responseText) : null;

  if (
    response.status === 301 ||
    response.status === 302 ||
    response.status === 303 ||
    response.status === 307 ||
    response.status === 308
  ) {
    return NextResponse.json(
      {
        status: "failure",
        message:
          "Upstream returned a redirect instead of JSON. This usually means Laravel treated the request as a web request (HTML) or validation failed. Ensure Accept: application/json and correct payload.",
        redirect: location || null,
      },
      { status: 502 },
    );
  }

  if (!response.ok) {
    const message =
      (parsed as any)?.message ||
      (parsed as any)?.error ||
      `API Error: ${response.status} ${response.statusText}`;
    return NextResponse.json(
      {
        status: "failure",
        message,
      },
      { status: response.status },
    );
  }

  if (!parsed || contentType.includes("text/html") || responseText.trim().startsWith("<!DOCTYPE")) {
    return NextResponse.json(
      {
        status: "failure",
        message:
          "Upstream returned HTML instead of JSON. This usually happens when Laravel returns a web page (welcome/login) or redirects on validation errors. Postman works because it requests JSON; we now force JSON, but your backend may still be returning HTML.",
      },
      { status: 502 },
    );
  }

  return NextResponse.json(parsed, { status: response.status });
}