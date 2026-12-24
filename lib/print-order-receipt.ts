import { formatCurrency } from "@/lib/utils";
import {
  getItemCustomizations,
  type OrderSuccessSummary,
} from "@/lib/order-success";

const metaRow = (label: string, value: string) => `
  <div class="meta-row">
    <span class="meta-label">${label}</span>
    <span class="meta-value">${value}</span>
  </div>
`;

const moneyRow = (label: string, amount: number, extra = "") =>
  amount > 0
    ? `<div class="meta-row" ${extra}>
        <span class="meta-label" ${extra}>${label}</span>
        <span class="meta-value">${label === "Discount" ? "-" : ""}${formatCurrency(amount)}</span>
      </div>`
    : "";

export function printOrderReceipt(summary: OrderSuccessSummary) {
  const printIframe = document.createElement("iframe");
  printIframe.style.position = "fixed";
  printIframe.style.top = "-10000px";
  printIframe.style.left = "-10000px";
  document.body.appendChild(printIframe);

  const doc = printIframe.contentWindow?.document;
  if (!doc) return;

  const itemsHtml = summary.items
    .map((item: any) => {
      const customizations = getItemCustomizations(item)
        .map(
          (entry) =>
            `<div class="item-sub">+ ${entry.name}${
              entry.isExtra && entry.price
                ? ` (+${formatCurrency(entry.price)})`
                : ""
            }</div>`,
        )
        .join("");

      return `
        <div class="item-row">
          <div class="item-details">
            <div class="item-name">${item.quantity}x ${item.name}</div>
            ${
              item.variant?.name
                ? `<div class="item-sub">Variant: ${item.variant.name}</div>`
                : ""
            }
            ${customizations}
          </div>
          <div style="font-weight: 600;">${formatCurrency(
            item.calculated_price ?? item.price ?? 0,
          )}</div>
        </div>
      `;
    })
    .join("");

  doc.open();
  doc.write(`
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <title>Receipt - Order ${summary.orderId}</title>
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; margin: 0; padding: 24px; color: #111; font-size: 13px; line-height: 1.4; }
          .receipt-box { max-width: 360px; margin: 0 auto; border: 1px solid #e5e7eb; padding: 20px; border-radius: 8px; }
          .header { text-align: center; padding-bottom: 16px; border-bottom: 1px dashed #cbd5e1; margin-bottom: 16px; }
          .restaurant-name { font-size: 18px; font-weight: 700; margin: 0 0 4px 0; text-transform: uppercase; letter-spacing: 0.5px; }
          .receipt-title { font-size: 12px; color: #64748b; margin: 0; text-transform: uppercase; }
          .meta-row { display: flex; justify-content: space-between; margin-bottom: 6px; font-size: 12px; }
          .meta-label { color: #64748b; }
          .meta-value { font-weight: 600; }
          .section-divider { border-top: 1px dashed #cbd5e1; margin: 14px 0; }
          .item-row { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 8px; }
          .item-details { max-width: 70%; }
          .item-name { font-weight: 600; }
          .item-sub { font-size: 11px; color: #64748b; margin-top: 2px; }
          .total-row { display: flex; justify-content: space-between; font-size: 15px; font-weight: 700; padding-top: 8px; border-top: 1px solid #111; margin-top: 10px; }
          .footer { text-align: center; margin-top: 20px; font-size: 11px; color: #64748b; border-top: 1px dashed #cbd5e1; padding-top: 14px; }
        </style>
      </head>
      <body>
        <div class="receipt-box">
          <div class="header">
            <h1 class="restaurant-name">Amaanah Restaurant</h1>
            <p class="receipt-title">Order Receipt</p>
            <p style="margin: 4px 0 0; font-size: 11px; color: #94a3b8;">${new Date().toLocaleString()}</p>
          </div>
          ${metaRow("Order ID:", summary.orderId)}
          ${
            summary.dayOrderNumber
              ? metaRow("Day Order #:", `#${summary.dayOrderNumber}`)
              : ""
          }
          <div class="meta-row">
            <span class="meta-label">Order Type:</span>
            <span class="meta-value" style="text-transform: capitalize;">${summary.orderType}</span>
          </div>
          <div class="meta-row">
            <span class="meta-label">Payment:</span>
            <span class="meta-value" style="text-transform: capitalize;">${summary.paymentMethod}</span>
          </div>
          <div class="section-divider"></div>
          ${metaRow("Customer:", summary.customerName)}
          ${summary.customerPhone ? metaRow("Phone:", summary.customerPhone) : ""}
          ${
            summary.orderType === "delivery" && summary.formattedAddress
              ? `<div class="meta-row" style="align-items: flex-start;">
                  <span class="meta-label">Address:</span>
                  <span class="meta-value" style="text-align: right; max-width: 60%;">${summary.formattedAddress}</span>
                </div>`
              : ""
          }
          <div class="section-divider"></div>
          <div style="margin-bottom: 12px;">
            <div style="font-weight: 700; font-size: 12px; text-transform: uppercase; margin-bottom: 8px; color: #475569;">Items Ordered</div>
            ${itemsHtml}
          </div>
          <div class="section-divider"></div>
          ${metaRow("Subtotal:", formatCurrency(summary.subtotal))}
          ${
            summary.vatAmount > 0
              ? metaRow(
                  `VAT${summary.vatType ? ` (${summary.vatType})` : ""}:`,
                  formatCurrency(summary.vatAmount),
                )
              : ""
          }
          ${moneyRow("Service Charge", summary.serviceCharge)}
          ${moneyRow("Delivery Fee", summary.deliveryCharge)}
          ${moneyRow("Discount", summary.discountTotal, 'style="color: #16a34a;"')}
          <div class="total-row">
            <span>Total to Pay:</span>
            <span>${formatCurrency(summary.totalPrice)}</span>
          </div>
          <div class="footer">
            <p style="margin: 0 0 4px 0;">Thank you for ordering with us!</p>
            <p style="margin: 0;">Please keep this receipt for your reference.</p>
          </div>
        </div>
      </body>
    </html>
  `);
  doc.close();

  printIframe.contentWindow?.focus();
  setTimeout(() => {
    printIframe.contentWindow?.print();
    setTimeout(() => {
      if (document.body.contains(printIframe)) {
        document.body.removeChild(printIframe);
      }
    }, 1000);
  }, 250);
}
