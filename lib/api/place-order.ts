const postJson = async (url: string, data: any) => {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
    cache: "no-store",
  });

  return response.json();
};

export const createOrder = async (data: any, reservationId?: string | null, key?: string | null) => {
  let url = `/api/place-order`;
  if (reservationId && key) {
    url += `?reservation_id=${reservationId}&key=${key}`;
  }
  return postJson(url, data);
};

export const getDiscount = async (data: any) => {
  const params = new URLSearchParams({
    loyalty_discount_code: data.loyalty_discount_code || "",
    order_types: data.order_types || "",
    sub_total: data.sub_total?.toString() || "",
  }).toString();
  
  const response = await fetch(`/api/get-discount?${params}`, {
    method: "GET",
    headers: { "Content-Type": "application/json" },
    cache: "no-store",
  });

  return response.json();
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