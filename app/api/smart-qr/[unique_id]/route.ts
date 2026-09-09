import { NextRequest, NextResponse } from "next/server";
import { getErrorMessage } from "@/lib/api/get-error-message";
import { baseUrl, getApiHeaders } from "@/lib/https";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ unique_id: string }> }
) {
  const { unique_id } = await params;

  if (!unique_id) {
    return NextResponse.json(
      { status: "failure", message: "Missing unique_id" },
      { status: 400 }
    );
  }

  const apiUrl = `${baseUrl}/api/online-order/smart-qr/${unique_id}`;

  try {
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
        { status: "failure", message },
        { status: response.status }
      );
    }

    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error: any) {
    return NextResponse.json(
      { status: "failure", message: error?.message || "Failed to fetch QR code data" },
      { status: 500 }
    );
  }
}
