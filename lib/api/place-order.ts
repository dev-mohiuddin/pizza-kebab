const postJson = async (url: string, data: any) => {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
    cache: "no-store",
  });

  const text = await response.text();
  if (!text) {
    return {
      status: "failure",
      message: `Empty response (${response.status})`,
    };
  }

  try {
    return JSON.parse(text);
  } catch {
    return {
      status: "failure",
      message: `Invalid JSON response (${response.status})`,
    };
  }
};

export const createOrder = async (data: any, reservationId?: string | null, key?: string | null) => {
  let url = `/api/place-order`;
  if (reservationId && key) {
    url += `?reservation_id=${reservationId}&key=${key}`;
  }
  return postJson(url, data);
};

export interface DiscountCalculationQuote {
  restaurant_id?: number;
  postcode?: string | null;
  order_total?: number | null;
  deliverable?: boolean | null;
  reason?: string | null;
  message?: string | null;
  delivery_fee?: number | null;
  total_vat?: number | null;
  vat_type?: "inclusive" | "exclusive" | string | null;
  service_charge?: number | null;
  delivery_total?: number | null;
  grand_total?: number | null;
  distance_miles?: number | null;
  minimum_order?: number | null;
  maximum_order?: number | null;
  payment_methods?: string[];
  discount_amount?: number | null;
  online_discount_amount?: number | null;
  total_price?: number | null;
}

export interface DiscountCalculationResponse {
  status: "success" | "failure" | string;
  message?: string;
  data?: DiscountCalculationQuote;
}

export const getDiscount = async (data: {
  loyalty_discount_code: string;
  order_types: string;
  sub_total: number | string;
  delivery_fee?: number | string;
  service_charge?: number | string;
  total_vat?: number | string;
  vat_type?: string;
  delivery_total?: number | string;
  distance_miles?: number | string;
  postcode?: string;
  items?: any[];
}): Promise<DiscountCalculationResponse> => {
  const response = await fetch(`/api/get-discount`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
    cache: "no-store",
  });

  const text = await response.text();
  if (!text) {
    return {
      status: "failure",
      message: `Empty response (${response.status})`,
    };
  }

  try {
    return JSON.parse(text);
  } catch {
    return {
      status: "failure",
      message: `Invalid JSON response (${response.status})`,
    };
  }
};

export const websiteConfig = async () => {
  return fetch(`/api/website-config`, {
    cache: "no-store",
  }).then((res) => res.json());
};

export const getOnlineDiscountQuote = async () => {
  const response = await fetch(`/api/online-discount-quote`, {
    method: "GET",
    headers: { "Content-Type": "application/json" },
    cache: "no-store",
  });
  return response.json();
};
