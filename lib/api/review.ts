import { getErrorMessage } from "@/lib/api/get-error-message";
import { baseUrl, getApiHeaders } from "@/lib/https";

const RESTAURANT_ID = process.env.NEXT_PUBLIC_RESTAURANT_ID || process.env.RESTAURANT_ID || "1";

export const getReviews = async () => {
  try {
    const params = new URLSearchParams({
      restaurantId: RESTAURANT_ID,
    }).toString();
    const isServer = typeof window === "undefined";

    const url = isServer
      ? `${baseUrl}/api/online-order/restaurant/${RESTAURANT_ID}/reviews`
      : `/api/review?${params}`;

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
        : data?.message || "Failed to fetch reviews";
      return { status: "failure", message, data: { reviews: [] } };
    }

    return data;
  } catch (error: any) {
    return {
      status: "failure",
      message: error?.message || "Failed to fetch reviews",
      data: {
        reviews: [],
      },
    };
  }
};
