import { baseUrl, getApiHeaders } from "@/lib/https";

export async function fetchAllSettings() {
  try {
    const restaurantId = process.env.NEXT_PUBLIC_RESTAURANT_ID || process.env.RESTAURANT_ID || '1';
    const apiUrl = `${baseUrl}/api/online-order/restaurant/${restaurantId}/website-config`;
    const response = await fetch(apiUrl, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        ...getApiHeaders(),
      },
      next: { revalidate: 300 },
    });

    if (!response.ok) {
      const errorMessage = `Failed to fetch website settings: ${response.status} ${response.statusText}`;

      throw new Error(errorMessage);
    }
    const data = await response.json();

    if (data && data.status === "success" && data.data) {
      return data.data;
    }

    const invalidResponseMessage = `Invalid settings response: ${data?.message || "Unknown error"}`;
    throw new Error(invalidResponseMessage);
  } catch (error) {
    const errorMessage =
      error instanceof Error
        ? error.message
        : "Failed to fetch website settings";
    throw new Error(errorMessage);
  }
}

export async function fetchRestaurantSettings() {
  try {
    const restaurantId = process.env.NEXT_PUBLIC_RESTAURANT_ID || process.env.RESTAURANT_ID || '1';
    const apiUrl = `${baseUrl}/api/online-order/restaurant/${restaurantId}/settings`;
    const response = await fetch(apiUrl, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        ...getApiHeaders(),
      },
      next: { revalidate: 300 },
    });

    if (!response.ok) {
      const errorMessage = `Failed to fetch restaurant settings: ${response.status} ${response.statusText}`;
      throw new Error(errorMessage);
    }
    const data = await response.json();

    if (data && data.status === "success" && data.data) {
      return data.data;
    }

    const invalidResponseMessage = `Invalid settings response: ${data?.message || "Unknown error"}`;
    throw new Error(invalidResponseMessage);
  } catch (error) {
    const errorMessage =
      error instanceof Error
        ? error.message
        : "Failed to fetch restaurant settings";
    throw new Error(errorMessage);
  }
}
