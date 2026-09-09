import { baseUrl, getApiHeaders } from "../https";

const normalizeBaseUrl = (base = "") => base.replace(/\/$/, "")

const INTERNAL_BASE_URL = normalizeBaseUrl(
  process.env.NEXT_PUBLIC_INTERNAL_API_BASE_URL ||
    process.env.NEXT_PUBLIC_APP_URL ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000"),
)

const getExternalUrl = (localUrl) => {
  const restaurantId = process.env.RESTAURANT_ID || "1";
  
  let urlObj;
  try {
    urlObj = new URL(localUrl, "http://localhost");
  } catch (e) {
    return `${baseUrl}${localUrl}`;
  }
  
  const pathname = urlObj.pathname;
  const searchParams = urlObj.searchParams;

  if (pathname === "/api/menu-categories") {
    let externalUrl = `${baseUrl}/api/online-order/menu-items`;
    const resId = searchParams.get("reservation_id");
    const key = searchParams.get("key");
    if (resId && key) {
      externalUrl += `?reservation_id=${resId}&key=${key}`;
    }
    return externalUrl;
  }

  if (pathname === "/api/menu-items") {
    const menuId = searchParams.get("menuId");
    const categoryId = searchParams.get("categoryId");
    const resId = searchParams.get("reservation_id");
    const key = searchParams.get("key");

    let externalUrl = categoryId
      ? `${baseUrl}/api/online-order/restaurant/${restaurantId}/menu_item/${menuId}/category/${categoryId}`
      : `${baseUrl}/api/online-order/restaurant/${restaurantId}/menu_item/${menuId}`;

    if (resId && key) {
      externalUrl += `${externalUrl.includes("?") ? "&" : "?"}reservation_id=${resId}&key=${key}`;
    }
    return externalUrl;
  }

  // Check dynamic pattern: /api/reservations/[id]
  const reservationMatch = pathname.match(/^\/api\/reservations\/([^/]+)$/);
  if (reservationMatch) {
    const reservationId = reservationMatch[1];
    const key = searchParams.get("key");
    let externalUrl = `${baseUrl}/api/online-order/restaurant/${restaurantId}/reservations/${reservationId}`;
    if (key) {
      externalUrl += `?key=${key}`;
    }
    return externalUrl;
  }

  return `${baseUrl}${localUrl}`;
};

const resolveUrl = (inputUrl = "") => {
  if (/^https?:\/\//.test(inputUrl)) return inputUrl
  if (typeof window === "undefined") {
    return getExternalUrl(inputUrl);
  }
  return `${INTERNAL_BASE_URL}${inputUrl}`
}

const fetchJson = async (url, options = {}) => {
  try {
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 30000) 

    const headers = {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    };

    if (typeof window === "undefined" && !/^https?:\/\//.test(url)) {
      Object.assign(headers, getApiHeaders());
    }

    const response = await fetch(resolveUrl(url), {
      method: options.method || "GET",
      ...options,
      headers,
      signal: controller.signal,
    })

    clearTimeout(timeoutId)

    // Check if response has content
    if (!response.ok) {
      let data = null
      try {
        data = await response.json()
        // console.log("Error response data:", data)
      } catch (e) {
        // console.log("Error parsing error response as JSON:", e)
      }
      const error = new Error(data?.message || `Request failed with status ${response.status}`)
      error.status = response.status
      throw error
    }

    // Handle empty response
    const contentLength = response.headers.get('content-length')
    if (contentLength === '0' || !response.body) {
      return { status: "success", data: {} }
    }

    let data
    try {
      data = await response.json()
    } catch (e) {
      return { status: "success", data: {} }
    }

    if (data?.status === "failure") {
      const error = new Error(data?.message || "Request failed")
      error.status = response.status
      throw error
    }

    return data
  } catch (error) {
    
    if (error?.name === "AbortError") {
      throw new Error(`Request timeout: ${url}`)
    }
    throw error
  }
}

const ensureMenuShape = (payload = {}) => ({
  items: payload?.data?.items ?? [],
  categories: payload?.data?.categories ?? [],
  subCategories: payload?.data?.sub_categories ?? [],
})

export const getMenuCategories = async (reservationId, reservationKey) => {
  let apiUrl = `/api/menu-categories`
  if (reservationId && reservationKey) {
    apiUrl += `?reservation_id=${reservationId}&key=${reservationKey}`
  }
  const data = await fetchJson(apiUrl)
  return data?.data?.menuItems ?? []
}

export const getMenuItemsByMenuId = async (menuId, reservationId, reservationKey) => {
  if (!menuId) {
    return {
      items: [],
      categories: [],
      subCategories: [],
    }
  }

  try {
    let apiUrl = `/api/menu-items?menuId=${menuId}`
    if (reservationId && reservationKey) {
      apiUrl += `&reservation_id=${reservationId}&key=${reservationKey}`
    }
    const data = await fetchJson(apiUrl)
    return ensureMenuShape(data)
  } catch (error) {
    try {
      let apiUrl = `/api/menu-items?menuId=${menuId}`
      if (reservationId && reservationKey) {
        apiUrl += `&reservation_id=${reservationId}&key=${reservationKey}`
      }
      const headers = {};
      if (typeof window === "undefined") {
        Object.assign(headers, getApiHeaders());
      }
      const response = await fetch(resolveUrl(apiUrl), {
        cache: "no-store",
        headers,
      })
      const data = await response.json()
      
      // If it's a reservation validation error, pass it through
      if (data?.errorType === "reservation_validation") {
        console.log("[getMenuItemsByMenuId] Reservation Validation Error:", data?.errorCode)
        return {
          items: [],
          categories: [],
          subCategories: [],
          errorType: data.errorType,
          errorCode: data.errorCode,
          message: data.message,
          data: data.data,
        }
      }
    } catch (e) {
      // Silent fail on retry
    }
    
    // Return empty data for other errors
    return {
      items: [],
      categories: [],
      subCategories: [],
    }
  }
}

export const getMenuItemsByCtgId = async (itemId, ctgId, reservationId, reservationKey) => {
  if (!ctgId) {
    return {
      items: [],
      categories: [],
      subCategories: [],
    }
  }

  try {
    let apiUrl = `/api/menu-items?menuId=${itemId}&categoryId=${ctgId}`
    if (reservationId && reservationKey) {
      apiUrl += `&reservation_id=${reservationId}&key=${reservationKey}`
    }
    const data = await fetchJson(apiUrl)
    return ensureMenuShape(data)
  } catch (error) {
    // console.log(error, "Error fetching menu items by category")
    // Return empty data instead of throwing
    return {
      items: [],
      categories: [],
      subCategories: [],
    }
  }
}

export const getReservationDetails = async (reservationId, key) => {
  if (!reservationId || !key) {
    return null
  }

  try {
    const data = await fetchJson(`/api/reservations/${reservationId}?key=${key}`)
    return data?.data?.reservation ?? null
  } catch (error) {
    return null
  }
}
