export interface OrderCustomization {
  name: string;
  price?: number;
  isExtra: boolean;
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
  vatAmount: number;
  vatType: string;
  serviceCharge: number;
  deliveryCharge: number;
  discountTotal: number;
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

export function getOrderSuccessSummary(orderData: any): OrderSuccessSummary {
  const delivery = orderData?.delivery;
  const subtotal = Number(orderData?.subtotal || orderData?.order_total || 0);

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
    vatAmount: Number(orderData?.vat?.total_vat ?? orderData?.total_vat ?? 0),
    vatType: orderData?.vat?.type || orderData?.vat_type || "",
    serviceCharge: Number(
      orderData?.service_charge_amount ?? orderData?.service_charge ?? 0,
    ),
    deliveryCharge: Number(orderData?.delivery_charge || 0),
    discountTotal: Number(
      orderData?.discount_total ?? orderData?.discount_amount ?? 0,
    ),
    totalPrice: Number(
      orderData?.total_price ?? orderData?.order_total ?? subtotal,
    ),
    paymentMethod:
      orderData?.payment?.payment_method || orderData?.payment_method || "cash",
  };
}
