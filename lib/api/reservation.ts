export interface CreateReservationPayload {
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  reservation_date: string;
  start_time: string;
  end_time: string | null;
  guest: number;
  advance: number | null;
  note: string | null;
}

export async function createReservation(payload: CreateReservationPayload) {
  const response = await fetch(`/api/reservations`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
    cache: "no-store",
  });

  const responseText = await response.text();
  const data = (() => {
    if (!responseText) return null;
    try {
      return JSON.parse(responseText);
    } catch {
      return null;
    }
  })();

  if (!response.ok || (data as any)?.status === "failure") {
    const message =
      (data as any)?.message ||
      `Failed to submit reservation (${response.status})`;
    throw new Error(message);
  }

  if (!data) {
    throw new Error("Failed to submit reservation (invalid server response)");
  }

  return data;
}