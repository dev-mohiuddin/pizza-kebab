import { NextResponse } from "next/server";

import { getErrorMessage } from "@/lib/api/get-error-message";
import { baseUrl, getApiHeaders } from "@/lib/https";

export async function GET() {
  const headers = {
    "Content-Type": "application/json",
    ...getApiHeaders(),
  };

  const response = await fetch(`${baseUrl}/api/online-order/outlets`, {
    method: "GET",
    headers,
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