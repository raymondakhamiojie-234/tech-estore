import { storeConfig } from "@/store.config";
import { formatMoney } from "./money";

export function normalizeWhatsAppNumber(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("0") && digits.length === 11) {
    return `234${digits.slice(1)}`;
  }
  return digits;
}

export interface WhatsAppOrderItem {
  name: string;
  variant?: string | null;
  qty: number;
  priceKobo: number;
}

export function buildWhatsAppOrderUrl(params: {
  orderNumber?: string;
  customerName?: string;
  phone?: string;
  address?: string;
  zoneName?: string;
  items: WhatsAppOrderItem[];
  subtotalKobo: number;
  deliveryFeeKobo: number;
  discountKobo?: number;
  totalKobo: number;
  paid?: boolean;
}): string {
  const phone = normalizeWhatsAppNumber(storeConfig.contact.whatsappNumber);
  const lines: string[] = [];

  if (params.orderNumber) {
    lines.push(
      `Hello ${storeConfig.shortName}! ${
        params.paid ? "I just paid for my order" : "I'd like to place an order"
      } (${params.orderNumber}):`
    );
  } else {
    lines.push(`Hello ${storeConfig.shortName}! I'd like to order:`);
  }

  lines.push("");
  for (const item of params.items) {
    const variantStr = item.variant ? ` (${item.variant})` : "";
    lines.push(
      `• ${item.qty}x ${item.name}${variantStr} — ${formatMoney(
        item.priceKobo * item.qty
      )}`
    );
  }

  lines.push("");
  lines.push(`Subtotal: ${formatMoney(params.subtotalKobo)}`);
  lines.push(
    `Delivery${params.zoneName ? ` (${params.zoneName})` : ""}: ${formatMoney(
      params.deliveryFeeKobo
    )}`
  );
  if (params.discountKobo && params.discountKobo > 0) {
    lines.push(`Discount: -${formatMoney(params.discountKobo)}`);
  }
  lines.push(`*Total: ${formatMoney(params.totalKobo)}*`);

  if (params.customerName || params.address) {
    lines.push("");
    if (params.customerName) lines.push(`Name: ${params.customerName}`);
    if (params.phone) lines.push(`Phone: ${params.phone}`);
    if (params.address) lines.push(`Address: ${params.address}`);
  }

  const text = encodeURIComponent(lines.join("\n"));
  return `https://wa.me/${phone}?text=${text}`;
}

export function buildWhatsAppInquiryUrl(productName: string): string {
  const phone = normalizeWhatsAppNumber(storeConfig.contact.whatsappNumber);
  const text = encodeURIComponent(
    `Hello ${storeConfig.shortName}, I have a question about "${productName}".`
  );
  return `https://wa.me/${phone}?text=${text}`;
}
