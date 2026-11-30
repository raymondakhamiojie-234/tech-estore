import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, Clock } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { verifyTransaction } from "@/lib/paystack";
import { confirmOrderPaid } from "@/lib/order-service";
import { formatMoney } from "@/lib/money";
import { buildWhatsAppOrderUrl } from "@/lib/whatsapp";
import { WhatsAppButton } from "@/components/WhatsAppButton";

export const dynamic = "force-dynamic";

export default async function OrderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let order = await prisma.order.findUnique({
    where: { id },
    include: { items: true },
  });

  if (!order) notFound();

  if (
    order.status === "PENDING" &&
    order.paymentMethod === "paystack" &&
    order.paystackRef
  ) {
    try {
      const tx = await verifyTransaction(order.paystackRef);
      if (tx.status === "success" && tx.currency === "NGN") {
        const res = await confirmOrderPaid(tx.reference, tx.amount);
        if (res.order) order = res.order;
      }
    } catch {
      // keep pending state
    }
  }

  const isPaid = order.status !== "PENDING" && order.status !== "CANCELLED";

  const waUrl = buildWhatsAppOrderUrl({
    orderNumber: order.orderNumber,
    customerName: order.customerName,
    phone: order.customerPhone,
    address: order.address,
    zoneName: order.zoneName,
    items: order.items.map((i) => ({
      name: i.productName,
      variant: i.selectedVariant,
      qty: i.qty,
      priceKobo: i.priceAtPurchase,
    })),
    subtotalKobo: order.subtotal,
    deliveryFeeKobo: order.deliveryFee,
    discountKobo: order.discountAmount,
    totalKobo: order.total,
    paid: isPaid,
  });

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <div className="space-y-6 rounded-2xl border border-white/10 bg-[#14171c] p-6 sm:p-8">
        <div className="flex items-start gap-3">
          {isPaid ? (
            <CheckCircle2 className="h-7 w-7 shrink-0 text-emerald-400" />
          ) : (
            <Clock className="h-7 w-7 shrink-0 text-[#ff6b1a]" />
          )}
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-neutral-400">
              Order {order.orderNumber}
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold text-white">
              {isPaid
                ? "Payment Confirmed"
                : order.paymentMethod === "whatsapp"
                ? "Order Sent to WhatsApp"
                : "Awaiting Payment Confirmation"}
            </h1>
            <p className="mt-1 text-sm text-neutral-400">
              Status: <span className="font-semibold text-white">{order.status}</span>
            </p>
          </div>
        </div>

        <div className="space-y-1 rounded-xl border border-white/10 bg-[#1a1d24] p-4 text-sm text-neutral-300">
          <p>
            <strong className="text-white">Customer:</strong> {order.customerName} ({order.customerPhone})
          </p>
          <p>
            <strong className="text-white">Address:</strong> {order.address}
          </p>
          <p>
            <strong className="text-white">Delivery:</strong> {order.zoneName}
          </p>
        </div>

        <ul className="divide-y divide-white/10 text-sm text-neutral-200">
          {order.items.map((item) => (
            <li key={item.id} className="flex justify-between py-2.5">
              <span>
                {item.qty}x {item.productName}
                {item.selectedVariant ? ` (${item.selectedVariant})` : ""}
              </span>
              <span className="font-semibold text-white">
                {formatMoney(item.priceAtPurchase * item.qty)}
              </span>
            </li>
          ))}
        </ul>

        <div className="space-y-1.5 border-t border-white/10 pt-4 text-sm">
          <div className="flex justify-between text-neutral-400">
            <span>Subtotal</span>
            <span>{formatMoney(order.subtotal)}</span>
          </div>
          <div className="flex justify-between text-neutral-400">
            <span>Delivery</span>
            <span>{formatMoney(order.deliveryFee)}</span>
          </div>
          {order.discountAmount > 0 && (
            <div className="flex justify-between text-emerald-400">
              <span>Discount</span>
              <span>-{formatMoney(order.discountAmount)}</span>
            </div>
          )}
          <div className="flex justify-between border-t border-white/10 pt-2 text-base font-bold text-white">
            <span>Total</span>
            <span className="text-[#ff6b1a]">{formatMoney(order.total)}</span>
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <WhatsAppButton
            href={waUrl}
            label="Send Order on WhatsApp"
            className="flex-1 rounded-lg"
          />
          <Link
            href="/"
            className="rounded-lg border border-white/20 px-5 py-3 text-center text-xs font-bold uppercase tracking-wider text-white hover:border-[#ff6b1a]"
          >
            Back to Shop
          </Link>
        </div>
      </div>
    </div>
  );
}
