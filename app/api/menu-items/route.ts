import { NextRequest, NextResponse } from "next/server";

import { getErrorMessage } from "@/lib/api/get-error-message";
import { baseUrl, getApiHeaders } from "@/lib/https";

export async function GET(req: NextRequest) {
  const menuId = req.nextUrl.searchParams.get("menuId");
  const categoryId = req.nextUrl.searchParams.get("categoryId");
  const reservationId = req.nextUrl.searchParams.get("reservation_id");
  const reservationKey = req.nextUrl.searchParams.get("key");

  if (!menuId) {
    return NextResponse.json(
      { status: "failure", message: "Missing menuId" },
      { status: 400 }
    );
  }

  const restaurantId = process.env.NEXT_PUBLIC_RESTAURANT_ID || '1';
  let endpoint = categoryId
    ? `${baseUrl}/api/online-order/restaurant/${restaurantId}/menu_item/${menuId}/category/${categoryId}`
    : `${baseUrl}/api/online-order/restaurant/${restaurantId}/menu_item/${menuId}`;

  const query = new URLSearchParams();
  query.set("type", reservationId ? "reservation" : "online");
  if (reservationId && reservationKey) {
    query.set("reservation_id", reservationId);
    query.set("key", reservationKey);
  }
  endpoint += `?${query.toString()}`;

  console.log("[menu-items API] Endpoint:", endpoint);

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout - external API sometimes slow

    const response = await fetch(endpoint, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        ...getApiHeaders(),
      },
      cache: "no-store",
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    console.log("[menu-items API] Response Status:", response.status);

    if (!response.ok) {
      const responseData = await response.json();
      console.log("[menu-items API] Error Response:", responseData);
      
      // Handle reservation-specific validation errors
      const errorCode = responseData?.data?.code;
      if (errorCode === "reservation_not_approved" || errorCode === "order_already_placed") {
        console.log("[menu-items API] Reservation Validation Error:", errorCode);
        return NextResponse.json(
          {
            status: "failure",
            message: responseData?.message,
            errorType: "reservation_validation",
            errorCode: errorCode,
            data: responseData?.data,
          },
          { status: response.status }
        );
      }
      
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
  } catch (error: any) {
    
    // Return empty data instead of crashing
    if (error?.name === "AbortError") {
      return NextResponse.json(
        {
          status: "failure",
          message: "Request timeout - API server took too long to respond",
          data: { items: [], categories: [], sub_categories: [] }
        },
        { status: 504 }
      );
    }

    return NextResponse.json(
      {
        status: "failure",
        message: error?.message || "Unknown error occurred",
        data: { items: [], categories: [], sub_categories: [] }
      },
      { status: 500 }
    );
  }
}
