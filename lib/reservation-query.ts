export function buildReservationQuery(
  reservationId?: string | null,
  key?: string | null,
): string {
  if (!reservationId) return "";
  const params = new URLSearchParams();
  params.set("reservation_id", reservationId);
  if (key) params.set("key", key);
  return params.toString();
}

export function withReservationQuery(
  path: string,
  reservationId?: string | null,
  key?: string | null,
): string {
  const query = buildReservationQuery(reservationId, key);
  return query ? `${path}?${query}` : path;
}

export function appendSearchParams(
  path: string,
  searchParams?: Record<string, string | string[] | undefined> | null,
): string {
  if (!searchParams) return path;
  const params = new URLSearchParams();
  Object.entries(searchParams).forEach(([key, value]) => {
    if (typeof value === "string") params.set(key, value);
    else if (Array.isArray(value)) value.forEach((item) => params.append(key, item));
  });
  const query = params.toString();
  return query ? `${path}?${query}` : path;
}

export function getMenuRequestType(reservationId?: string | null): "reservation" | "online" {
  return reservationId ? "reservation" : "online";
}
