export interface ReservationDepositRule {
  id: number;
  min_guest_count: number;
  deposit_amount: string;
  status: boolean;
}

export interface ReservationDepositSetting {
  id: number;
  is_deposit_enabled: boolean;
}

export interface ReservationDefaultDuration {
  total_minutes: number;
  hours: number;
  minutes: number;
  label: string;
}

export interface ReservationDepositSettingsResponse {
  status: "success" | "failure";
  message?: string;
  data?: {
    reservation_deposit_setting?: ReservationDepositSetting;
    reservation_deposit_rules?: ReservationDepositRule[];
    has_payment_provider?: boolean;
    reservation_default_duration?: ReservationDefaultDuration;
  };
}

const RESTAURANT_ID = process.env.NEXT_PUBLIC_RESTAURANT_ID || "1";

export async function getReservationDepositSettings(): Promise<ReservationDepositSettingsResponse> {
  try {
    const params = new URLSearchParams({ restaurantId: RESTAURANT_ID }).toString();
    const response = await fetch(`/api/reservation-deposit-settings?${params}`, {
      cache: "no-store",
    });

    const data = (await response.json()) as ReservationDepositSettingsResponse;

    if (!response.ok) {
      return {
        status: "failure",
        message: data?.message || "Failed to fetch reservation deposit settings",
        data: {
          reservation_deposit_setting: { id: 0, is_deposit_enabled: false },
          reservation_deposit_rules: [],
        },
      };
    }

    return data;
  } catch (error: any) {
    return {
      status: "failure",
      message: error?.message || "Failed to fetch reservation deposit settings",
      data: {
        reservation_deposit_setting: { id: 0, is_deposit_enabled: false },
        reservation_deposit_rules: [],
      },
    };
  }
}
