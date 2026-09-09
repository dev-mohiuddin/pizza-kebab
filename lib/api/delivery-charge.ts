export const getDeliveryCharge = async (data: {
  postcode: string;
  order_total: number | string;
}) => {
  const params = new URLSearchParams({
    postcode: data.postcode || "",
    order_total: data.order_total?.toString() || "",
  }).toString();

  const response = await fetch(`/api/delivery-charge?${params}`, {
    method: "GET",
    headers: { "Content-Type": "application/json" },
    cache: "no-store",
  });

  return response.json();
};