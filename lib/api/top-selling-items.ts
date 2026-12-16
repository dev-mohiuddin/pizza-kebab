import { getErrorMessage } from "@/lib/api/get-error-message";
import { baseUrl, getApiHeaders } from "@/lib/https";

const RESTAURANT_ID = process.env.NEXT_PUBLIC_RESTAURANT_ID || "1";

export const getTopSellingItems = async () => {
  try {
    const params = new URLSearchParams({
      restaurantId: RESTAURANT_ID,
    }).toString();
    const isServer = typeof window === "undefined";

    const url = isServer
      ? `${baseUrl}/api/online-order/restaurant/${RESTAURANT_ID}/top-selling-items`
      : `/api/top-selling-items?${params}`;

    const response = await fetch(url, {
      method: "GET",
      headers: isServer
        ? {
            "Content-Type": "application/json",
            Accept: "application/json",
            ...getApiHeaders(),
          }
        : undefined,
      cache: "no-store",
    });

    const data = await response.json();

    if (!response.ok) {
      const message = isServer
        ? await getErrorMessage(response)
        : data?.message || "Failed to fetch top selling items";
      return { status: "failure", message, data: { items: [], categories: [] } };
    }

    return data;
  } catch (error: any) {
    return {
      status: "failure",
      message: error?.message || "Failed to fetch top selling items",
      data: {
        items: [],
        categories: [],
      },
    };
  }
};