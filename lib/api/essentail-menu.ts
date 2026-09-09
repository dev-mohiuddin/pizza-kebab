const fetchJson = async (url: string) => {
  const response = await fetch(url, { cache: "no-store" });
  const data = await response.json();

  if (!response.ok || data?.status === "failure") {
    const error = new Error(data?.message || "Request failed");
    (error as Error & { status?: number }).status = response.status;
    throw error;
  }

  return data;
};

export const getEssentialMenu = async (itemId: number, reservationId?: string | null, reservationKey?: string | null) => {
  let url = `/api/essential-menu?itemId=${itemId}`;
  if (reservationId && reservationKey) {
    url += `&reservation_id=${reservationId}&key=${reservationKey}`;
  }
  return fetchJson(url);
};

export const getVatRates = async () => {
  return fetchJson(`/api/vat-settings`);
};
