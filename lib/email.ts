import { Resend } from "resend";
import { storeConfig } from "@/store.config";
import { canUse } from "./tier";
import { formatMoney } from "./money";

interface OrderEmailPayload {
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  address: string;
  zoneName: string;
  subtotal: number;
  deliveryFee: number;
  discountAmount: number;
  total: number;
  items: {
    productName: string;
    selectedVariant?: string | null;
    qty: number;
    priceAtPurchase: number;
  }[];
}

function getResend(): Resend | null {
  const key = process.env.RESEND_API_KEY;
  if (!key) return null;
  return new Resend(key);
}

function renderItemsHtml(items: OrderEmailPayload["items"]): string {
  return items
    .map(
      (item) => `
      <tr>
        <td style="padding:8px 0;border-bottom:1px solid #eee;">
          ${item.qty}x ${item.productName}${
            item.selectedVariant ? ` (${item.selectedVariant})` : ""
          }
        </td>
        <td style="padding:8px 0;border-bottom:1px solid #eee;text-align:right;">
          ${formatMoney(item.priceAtPurchase * item.qty)}
        </td>
      </tr>`
    )
    .join("");
}

export async function sendOrderEmails(order: OrderEmailPayload): Promise<void> {
  const resend = getResend();
  if (!resend) return;

  const from =
    process.env.RESEND_FROM_EMAIL || `${storeConfig.shortName} <onboarding@resend.dev>`;

  // 1. Always alert the store owner on paid orders (even Starter)
  await resend.emails
    .send({
      from,
      to: storeConfig.contact.email,
      subject: `New Paid Order ${order.orderNumber} — ${formatMoney(order.total)}`,
      html: `
        <div style="font-family:sans-serif;max-width:560px;margin:0 auto;color:#111;">
          <h2>New Order Paid: ${order.orderNumber}</h2>
          <p><strong>Customer:</strong> ${order.customerName} (${order.customerPhone})</p>
          <p><strong>Email:</strong> ${order.customerEmail}</p>
          <p><strong>Delivery:</strong> ${order.address} — ${order.zoneName}</p>
          <table style="width:100%;border-collapse:collapse;margin:16px 0;">
            ${renderItemsHtml(order.items)}
          </table>
          <p>Subtotal: ${formatMoney(order.subtotal)}</p>
          <p>Delivery: ${formatMoney(order.deliveryFee)}</p>
          ${
            order.discountAmount > 0
              ? `<p>Discount: -${formatMoney(order.discountAmount)}</p>`
              : ""
          }
          <p style="font-size:18px;"><strong>Total Paid: ${formatMoney(order.total)}</strong></p>
        </div>
      `,
    })
    .catch((err) => console.error("Owner alert email failed:", err));

  // 2. Customer receipt is Growth+
  if (!canUse("emailReceipts")) return;

  await resend.emails
    .send({
      from,
      to: order.customerEmail,
      replyTo: storeConfig.contact.email,
      subject: `Order Confirmed (${order.orderNumber}) — ${storeConfig.name}`,
      html: `
        <div style="font-family:sans-serif;max-width:560px;margin:0 auto;color:#111;">
          <h2>Thank you for your order, ${order.customerName}!</h2>
          <p>Your payment has been confirmed for order <strong>${order.orderNumber}</strong>.</p>
          <table style="width:100%;border-collapse:collapse;margin:16px 0;">
            ${renderItemsHtml(order.items)}
          </table>
          <p>Subtotal: ${formatMoney(order.subtotal)}</p>
          <p>Delivery (${order.zoneName}): ${formatMoney(order.deliveryFee)}</p>
          ${
            order.discountAmount > 0
              ? `<p>Discount: -${formatMoney(order.discountAmount)}</p>`
              : ""
          }
          <p style="font-size:18px;"><strong>Total Paid: ${formatMoney(order.total)}</strong></p>
          <p style="color:#555;margin-top:24px;">
            Questions? Reply to this email or message us on WhatsApp.
          </p>
        </div>
      `,
    })
    .catch((err) => console.error("Customer receipt email failed:", err));
}
