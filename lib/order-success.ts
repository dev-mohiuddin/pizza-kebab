export interface OrderCustomization {
  name: string;
  price?: number;
  isExtra: boolean;
}

export interface OrderChargeLine {
  key: string;
  label: string;
  amount: number;
  badge?: string;
}

export interface OrderSuccessSummary {
  orderId: string;
  dayOrderNumber?: string | number | null;
  orderType: string;
  customerName: string;
  customerPhone?: string;
  formattedAddress: string;
  items: any[];
  subtotal: number;
  charges: OrderChargeLine[];
  totalPrice: number;
  paymentMethod: string;
}

const DEFAULT_KEYS = ["addons", "salads", "sauces", "toppings"] as const;
const EXTRA_KEYS = [
  "extra_addons",
  "extra_salads",
  "extra_sauces",
  "extra_toppings",
] as const;

const collectCustomizations = (
  item: any,
  keys: readonly string[],
  isExtra: boolean,
): OrderCustomization[] =>
  keys.flatMap((key) =>
    (item?.[key] || [])
      .filter((entry: any) => !entry?.canceled && entry?.name)
      .map((entry: any) => ({
        name: entry.name,
        isExtra,
        ...(isExtra ? { price: Number(entry.price || 0) } : {}),
      })),
  );

export function getItemCustomizations(item: any): OrderCustomization[] {
  return [
    ...collectCustomizations(item, DEFAULT_KEYS, false),
    ...collectCustomizations(item, EXTRA_KEYS, true),
  ];
}

const toMoney = (value: unknown) => {
  const amount = Number(value);
  return Number.isFinite(amount) && amount > 0
    ? Math.round(amount * 100) / 100
    : 0;
};

const firstMoney = (...values: unknown[]) => {
  for (const value of values) {
    const amount = toMoney(value);
    if (amount > 0) return amount;
  }
  return 0;
};

const sumMoney = (list: unknown, key: string) =>
  Array.isArray(list)
    ? list.reduce((total, entry) => total + toMoney(entry?.[key]), 0)
    : 0;

const isDisabledFlag = (value: unknown) =>
  value === false || value === 0 || value === "0" || value === "false";

function getOrderTips(orderData: any) {
  const resolved = firstMoney(
    orderData?.total_tips_amount,
    orderData?.tips_amount,
    orderData?.distributed_tips_amount,
    sumMoney(orderData?.tips_breakdown, "tip_amount"),
    orderData?.payment?.tip_amount,
    orderData?.payment?.tips_amount,
  );
  if (resolved > 0) return resolved;
  return orderData?.tip_type === "percentage" ? 0 : toMoney(orderData?.tips);
}

export function getOrderSuccessSummary(orderData: any): OrderSuccessSummary {
  const delivery = orderData?.delivery;
  const subtotal = Number(orderData?.subtotal || orderData?.order_total || 0);

  const charges: OrderChargeLine[] = [];
  const vat = toMoney(orderData?.vat?.total_vat ?? orderData?.total_vat);
  const vatType = String(orderData?.vat?.type || orderData?.vat_type || "").toLowerCase();
  const hideVat =
    isDisabledFlag(orderData?.vat?.is_vat_enabled) ||
    isDisabledFlag(orderData?.vat?.show_in_receipt);
  if (vat > 0 && !hideVat) {
    charges.push({ key: "vat", label: "VAT", amount: vat, badge: vatType || undefined });
  }

  const tips = getOrderTips(orderData);
  if (tips > 0) {
    charges.push({ key: "tips", label: "Tips", amount: tips });
  }

  return {
    orderId:
      orderData?.online_unique_id ||
      (orderData?.id ? `#${orderData.id}` : "N/A"),
    dayOrderNumber: orderData?.day_order_number,
    orderType: String(orderData?.order_type || "pickup").toLowerCase(),
    customerName:
      orderData?.customer_full_name ||
      orderData?.customer?.full_name ||
      "Valued Customer",
    customerPhone: orderData?.customer_number || orderData?.customer?.number,
    formattedAddress: [
      delivery?.door_no,
      delivery?.address_line_1 || orderData?.delivery_address,
      delivery?.address_line_2,
      delivery?.city,
      delivery?.postal_code,
    ]
      .filter(Boolean)
      .join(", "),
    items: orderData?.items || [],
    subtotal,
    charges,
    totalPrice: Number(
      orderData?.total_price ?? orderData?.order_total ?? subtotal,
    ),
    paymentMethod:
      orderData?.payment?.payment_method || orderData?.payment_method || "cash",
  };
}
