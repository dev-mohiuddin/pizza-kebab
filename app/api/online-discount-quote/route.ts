import { NextRequest, NextResponse } from "next/server";
import { getErrorMessage } from "@/lib/api/get-error-message";
import { baseUrl, getApiHeaders } from "@/lib/https";

export async function GET(req: NextRequest) {
  try {
    const restaurantId = process.env.NEXT_PUBLIC_RESTAURANT_ID || process.env.RESTAURANT_ID || '1';
    const apiUrl = `${baseUrl}/api/online-order/restaurant/${restaurantId}/online-discount-quote`;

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
  } catch (error: any) {
    console.error("Error fetching online-discount-quote proxy:", error);
    return NextResponse.json(
      {
        status: "failure",
        message: error?.message || "Internal Server Error",
      },
      { status: 500 }
    );
  }
}
