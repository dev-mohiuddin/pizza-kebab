import { baseUrl, getApiHeaders } from "../https";

const normalizeBaseUrl = (base = "") => base.replace(/\/$/, "")

const INTERNAL_BASE_URL = normalizeBaseUrl(
  process.env.NEXT_PUBLIC_INTERNAL_API_BASE_URL ||
    process.env.NEXT_PUBLIC_APP_URL ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "")
);

const appendMenuRequestParams = (url, reservationId, reservationKey) => {
  const params = new URLSearchParams();
  params.set("type", reservationId ? "reservation" : "online");
  if (reservationId && reservationKey) {
    params.set("reservation_id", reservationId);
    params.set("key", reservationKey);
  }
  return `${url}${url.includes("?") ? "&" : "?"}${params.toString()}`;
};

const getExternalUrl = (localUrl) => {
  const restaurantId = process.env.NEXT_PUBLIC_RESTAURANT_ID || "1";
  
  let urlObj;
  try {
    urlObj = new URL(localUrl, "http://localhost");
  } catch (e) {
    return `${baseUrl}${localUrl}`;
  }
  
  const pathname = urlObj.pathname;
  const searchParams = urlObj.searchParams;

  if (pathname === "/api/menu-categories") {
    const resId = searchParams.get("reservation_id");
    const key = searchParams.get("key");
    return appendMenuRequestParams(
      `${baseUrl}/api/online-order/menu-items`,
      resId,
      key,
    );
  }

  if (pathname === "/api/menu-items") {
    const menuId = searchParams.get("menuId");
    const categoryId = searchParams.get("categoryId");
    const resId = searchParams.get("reservation_id");
    const key = searchParams.get("key");

    let externalUrl = categoryId
      ? `${baseUrl}/api/online-order/restaurant/${restaurantId}/menu_item/${menuId}/category/${categoryId}`
      : `${baseUrl}/api/online-order/restaurant/${restaurantId}/menu_item/${menuId}`;

    return appendMenuRequestParams(externalUrl, resId, key);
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
  if (/^https?:\/\//.test(inputUrl)) return inputUrl;
  if (typeof window === "undefined") {
    return getExternalUrl(inputUrl);
  }
  if (INTERNAL_BASE_URL) {
    return `${INTERNAL_BASE_URL}${inputUrl}`;
  }
  return inputUrl;
};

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

const ensureMenuShape = (payload = {}) => {
  const items = payload?.data?.items ?? [];
  const categories = payload?.data?.categories ?? [];
  const subCategories =
    payload?.data?.sub_categories ??
    payload?.data?.subCategories ??
    (categories.length > 0 && !items.length ? categories : []);

  return {
    items,
    categories,
    subCategories,
  };
};

const emptyMenuShape = () => ({
  items: [],
  categories: [],
  subCategories: [],
});

const menuCategoryCache = new Map();
const MENU_CATEGORY_CACHE_TTL_MS = 60 * 1000;
const MENU_CATEGORY_FETCH_CONCURRENCY = 3;

const mapWithConcurrency = async (items, limit, mapper) => {
  const results = new Array(items.length);
  let nextIndex = 0;

  const workers = Array.from(
    { length: Math.min(limit, items.length) },
    async () => {
      while (nextIndex < items.length) {
        const currentIndex = nextIndex;
        nextIndex += 1;
        results[currentIndex] = await mapper(items[currentIndex], currentIndex);
      }
    },
  );

  await Promise.all(workers);
  return results;
};

const getMenuCategoryCacheKey = (menuId, categoryId, reservationId, reservationKey) =>
  `${menuId || ""}:${categoryId || ""}:${reservationId || ""}:${reservationKey || ""}:${reservationId ? "reservation" : "online"}`;

const hasKnownItemCount = (entry) =>
  entry?.items_count !== undefined && entry?.items_count !== null && entry?.items_count !== "";

const fetchMenuCategoryData = async (menuId, categoryId, reservationId, reservationKey) => {
  if (!menuId || !categoryId) {
    return { ...emptyMenuShape(), ok: false };
  }

  const cacheKey = getMenuCategoryCacheKey(menuId, categoryId, reservationId, reservationKey);
  const cached = menuCategoryCache.get(cacheKey);
  if (cached && Date.now() - cached.ts < MENU_CATEGORY_CACHE_TTL_MS) {
    return cached.data;
  }

  try {
    let apiUrl = appendMenuRequestParams(
      `/api/menu-items?menuId=${menuId}&categoryId=${categoryId}`,
      reservationId,
      reservationKey,
    );
    const data = await fetchJson(apiUrl);
    const shaped = { ...ensureMenuShape(data), ok: true };
    menuCategoryCache.set(cacheKey, { data: shaped, ts: Date.now() });
    return shaped;
  } catch (error) {
    return { ...emptyMenuShape(), ok: false };
  }
};

const categoryHasVisibleItems = async (
  menuId,
  category,
  reservationId,
  reservationKey,
  trail = new Set(),
) => {
  if (!category?.id) return false;
  if (hasKnownItemCount(category) && Number(category.items_count) <= 0) {
    return false;
  }

  const categoryId = category.id;
  if (trail.has(categoryId)) return false;

  const data = await fetchMenuCategoryData(
    menuId,
    categoryId,
    reservationId,
    reservationKey,
  );

  // Keep the category visible if the lookup failed, so a timeout cannot hide a real menu.
  if (!data?.ok) return true;
  if ((data.items || []).length > 0) return true;

  const nested = data.subCategories?.length
    ? data.subCategories
    : data.categories || [];
  if (!nested.length) return false;

  const nextTrail = new Set(trail);
  nextTrail.add(categoryId);
  const nestedChecks = await mapWithConcurrency(
    nested,
    MENU_CATEGORY_FETCH_CONCURRENCY,
    (child) =>
      categoryHasVisibleItems(
        menuId,
        child,
        reservationId,
        reservationKey,
        nextTrail,
      ),
  );
  return nestedChecks.some(Boolean);
};

const filterNonEmptyMenuCategories = async (
  menuId,
  categories,
  reservationId,
  reservationKey,
) => {
  if (!menuId || !Array.isArray(categories) || categories.length === 0) {
    return [];
  }

  const checks = await mapWithConcurrency(
    categories,
    MENU_CATEGORY_FETCH_CONCURRENCY,
    async (category) => {
      const keep = await categoryHasVisibleItems(
        menuId,
        category,
        reservationId,
        reservationKey,
      );
      return keep ? category : null;
    },
  );

  return checks.filter(Boolean);
};

const withNonEmptyMenuCategories = async (
  shape,
  menuId,
  reservationId,
  reservationKey,
) => {
  const categories = Array.isArray(shape?.categories) ? shape.categories : [];
  const subCategories = Array.isArray(shape?.subCategories) ? shape.subCategories : [];

  if (categories.length > 0) {
    return {
      ...shape,
      categories: await filterNonEmptyMenuCategories(
        menuId,
        categories,
        reservationId,
        reservationKey,
      ),
    };
  }

  if (subCategories.length > 0) {
    return {
      ...shape,
      subCategories: await filterNonEmptyMenuCategories(
        menuId,
        subCategories,
        reservationId,
        reservationKey,
      ),
    };
  }

  return shape;
};

export const getMenuCategories = async (reservationId, reservationKey) => {
  try {
    const apiUrl = appendMenuRequestParams(
      `/api/menu-categories`,
      reservationId,
      reservationKey,
    )
    const data = await fetchJson(apiUrl)
    return (data?.data?.menuItems ?? []).filter(
      (item) => Number(item?.items_count || 0) > 0,
    )
  } catch (error) {
    return []
  }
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
    const apiUrl = appendMenuRequestParams(
      `/api/menu-items?menuId=${menuId}`,
      reservationId,
      reservationKey,
    )
    const data = await fetchJson(apiUrl)
    return withNonEmptyMenuCategories(
      ensureMenuShape(data),
      menuId,
      reservationId,
      reservationKey,
    )
  } catch (error) {
    try {
      const apiUrl = appendMenuRequestParams(
        `/api/menu-items?menuId=${menuId}`,
        reservationId,
        reservationKey,
      )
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
    return emptyMenuShape()
  }

  const data = await fetchMenuCategoryData(
    itemId,
    ctgId,
    reservationId,
    reservationKey,
  )

  if (!data?.ok) {
    return emptyMenuShape()
  }

  const nestedSource = data.subCategories?.length
    ? data.subCategories
    : data.categories || []
  const nested = await filterNonEmptyMenuCategories(
    itemId,
    nestedSource,
    reservationId,
    reservationKey,
  )

  return {
    items: data.items || [],
    categories: data.categories || [],
    subCategories: nested,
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
