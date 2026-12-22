export interface DeliveryChargeQuote {
  restaurant_id: number;
  postcode: string;
  order_total: number;
  deliverable: boolean;
  reason: string | null;
  message: string | null;
  delivery_fee: number;
  total_vat: number;
  vat_type: "inclusive" | "exclusive" | string;
  service_charge: number;
  delivery_total: number;
  grand_total?: number;
  distance_miles: number;
  minimum_order: number;
  maximum_order: number;
  payment_methods: string[];
  delivery_time?: number | null;
  cooking_time?: number | null;
}

export interface DeliveryChargeResponse {
  status: "success" | "failure" | string;
  message?: string;
  data?: DeliveryChargeQuote;
  errors?: Record<string, string[]>;
}

export const getDeliveryCharge = async (data: {
  postcode: string;
  order_total: number | string;
  items?: any[];
}): Promise<DeliveryChargeResponse> => {
  const response = await fetch(`/api/delivery-charge`, {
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
