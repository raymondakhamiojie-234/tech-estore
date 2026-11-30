"use client";

import { useState } from "react";
import Link from "next/link";
import { useCart } from "./CartProvider";
import { formatMoney } from "@/lib/money";

interface Zone {
  id: string;
  name: string;
  fee: number;
  eta: string;
}

interface CheckoutClientProps {
  zones: Zone[];
  hasDeliveryZones: boolean;
  hasDiscounts: boolean;
  starterFlatFeeKobo: number;
  starterEtaText: string;
}

export function CheckoutClient({
  zones,
  hasDeliveryZones,
  hasDiscounts,
  starterFlatFeeKobo,
  starterEtaText,
}: CheckoutClientProps) {
  const { items, subtotalKobo, clearCart } = useCart();

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [address, setAddress] = useState("");
  const [zoneId, setZoneId] = useState(zones[0]?.id || "");
  const [discountInput, setDiscountInput] = useState("");
  const [appliedCode, setAppliedCode] = useState<string | null>(null);
  const [discountKobo, setDiscountKobo] = useState(0);
  const [discountMsg, setDiscountMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState<"paystack" | "whatsapp" | null>(null);
  const [error, setError] = useState<string | null>(null);

  const selectedZone = zones.find((z) => z.id === zoneId);
  const deliveryFeeKobo = hasDeliveryZones
    ? selectedZone?.fee ?? 0
    : starterFlatFeeKobo;
  const totalKobo = Math.max(0, subtotalKobo + deliveryFeeKobo - discountKobo);

  const applyDiscount = async () => {
    setDiscountMsg(null);
    if (!discountInput.trim()) return;
    try {
      const res = await fetch("/api/discounts/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: discountInput.trim(),
          subtotalKobo,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAppliedCode(null);
        setDiscountKobo(0);
        setDiscountMsg(data.error || "Invalid code");
        return;
      }
      setAppliedCode(data.code);
      setDiscountKobo(data.discountKobo);
      setDiscountMsg(
        `Code ${data.code} applied (-${formatMoney(data.discountKobo)})`
      );
    } catch {
      setDiscountMsg("Failed to validate discount code.");
    }
  };

  const submitOrder = async (method: "paystack" | "whatsapp") => {
    setError(null);
    setLoading(method);

    try {
      const payload = {
        customerName,
        customerPhone,
        customerEmail,
        address,
        zoneId: hasDeliveryZones ? zoneId : null,
        discountCode: appliedCode,
        items: items.map((i) => ({
          productId: i.productId,
          qty: i.qty,
          selectedVariant: i.selectedVariant,
        })),
      };

      const endpoint =
        method === "paystack" ? "/api/paystack/init" : "/api/orders";
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Something went wrong.");
        setLoading(null);
        return;
      }

      clearCart();
      if (method === "paystack" && data.authorizationUrl) {
        window.location.href = data.authorizationUrl;
      } else if (method === "whatsapp" && data.whatsappUrl) {
        window.open(data.whatsappUrl, "_blank", "noopener,noreferrer");
        window.location.href = `/order/${data.orderId}`;
      }
    } catch {
      setError("Network error. Please try again.");
      setLoading(null);
    }
  };

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-white/10 bg-[#14171c] p-10 text-center">
        <p className="text-neutral-400">Your cart is empty.</p>
        <Link
          href="/"
          className="mt-4 inline-block rounded-lg bg-[#ff6b1a] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#e55a10]"
        >
          Browse Products
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <div className="space-y-5 rounded-2xl border border-white/10 bg-[#14171c] p-6 lg:col-span-7">
        <h2 className="font-display text-lg font-bold text-white">
          Delivery Details
        </h2>

        {error && (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {error}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-xs font-semibold text-neutral-400">
              Full Name *
            </label>
            <input
              type="text"
              required
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Amaka Obi"
              className="mt-1 w-full rounded-lg border border-white/15 bg-[#1a1d24] px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-500 focus:border-[#ff6b1a] focus:outline-none"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-neutral-400">
              Phone (WhatsApp) *
            </label>
            <input
              type="tel"
              required
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              placeholder="08012345678"
              className="mt-1 w-full rounded-lg border border-white/15 bg-[#1a1d24] px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-500 focus:border-[#ff6b1a] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold text-neutral-400">
            Email Address * (for receipt)
          </label>
          <input
            type="email"
            required
            value={customerEmail}
            onChange={(e) => setCustomerEmail(e.target.value)}
            placeholder="amaka@example.com"
            className="mt-1 w-full rounded-lg border border-white/15 bg-[#1a1d24] px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-500 focus:border-[#ff6b1a] focus:outline-none"
          />
        </div>

        <div>
          <label className="text-xs font-semibold text-neutral-400">
            Delivery Address *
          </label>
          <textarea
            rows={2}
            required
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Street address, landmark, city"
            className="mt-1 w-full rounded-lg border border-white/15 bg-[#1a1d24] px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-500 focus:border-[#ff6b1a] focus:outline-none"
          />
        </div>

        {hasDeliveryZones ? (
          <div>
            <label className="text-xs font-semibold text-neutral-400">
              Delivery Zone *
            </label>
            <select
              value={zoneId}
              onChange={(e) => setZoneId(e.target.value)}
              className="mt-1 w-full rounded-lg border border-white/15 bg-[#1a1d24] px-3.5 py-2.5 text-sm text-white focus:border-[#ff6b1a] focus:outline-none"
            >
              {zones.map((z) => (
                <option key={z.id} value={z.id}>
                  {z.name} — {formatMoney(z.fee)} ({z.eta})
                </option>
              ))}
            </select>
          </div>
        ) : (
          <div className="rounded-lg border border-white/10 bg-[#1a1d24] px-4 py-3 text-xs text-neutral-300">
            Standard delivery: {formatMoney(starterFlatFeeKobo)} ({starterEtaText})
          </div>
        )}
      </div>

      <div className="h-fit space-y-5 rounded-2xl border border-white/10 bg-[#14171c] p-6 lg:col-span-5">
        <h2 className="font-display text-lg font-bold text-white">
          Order Summary
        </h2>

        <ul className="divide-y divide-white/10 text-sm">
          {items.map((item) => (
            <li
              key={`${item.productId}-${item.selectedVariant || "default"}`}
              className="flex justify-between py-2.5"
            >
              <div>
                <p className="font-medium text-white">
                  {item.qty}x {item.name}
                </p>
                {item.selectedVariant && (
                  <p className="text-xs text-neutral-400">
                    {item.selectedVariant}
                  </p>
                )}
              </div>
              <span className="font-semibold text-white">
                {formatMoney(item.priceKobo * item.qty)}
              </span>
            </li>
          ))}
        </ul>

        {hasDiscounts && (
          <div className="space-y-1.5">
            <div className="flex gap-2">
              <input
                type="text"
                value={discountInput}
                onChange={(e) => setDiscountInput(e.target.value)}
                placeholder="Discount code (e.g. WELCOME10)"
                className="flex-1 rounded-lg border border-white/15 bg-[#1a1d24] px-3 py-2 text-sm uppercase text-white placeholder:text-neutral-500"
              />
              <button
                type="button"
                onClick={applyDiscount}
                className="rounded-lg border border-white/20 px-4 py-2 text-xs font-bold uppercase tracking-wider text-white hover:border-[#ff6b1a] hover:text-[#ff6b1a]"
              >
                Apply
              </button>
            </div>
            {discountMsg && (
              <p className="text-xs text-neutral-300">{discountMsg}</p>
            )}
          </div>
        )}

        <div className="space-y-2 border-t border-white/10 pt-4 text-sm">
          <div className="flex justify-between text-neutral-400">
            <span>Subtotal</span>
            <span>{formatMoney(subtotalKobo)}</span>
          </div>
          <div className="flex justify-between text-neutral-400">
            <span>Delivery</span>
            <span>{formatMoney(deliveryFeeKobo)}</span>
          </div>
          {discountKobo > 0 && (
            <div className="flex justify-between text-emerald-400">
              <span>Discount ({appliedCode})</span>
              <span>-{formatMoney(discountKobo)}</span>
            </div>
          )}
          <div className="flex justify-between border-t border-white/10 pt-2 text-base font-bold text-white">
            <span>Total</span>
            <span className="text-[#ff6b1a]">{formatMoney(totalKobo)}</span>
          </div>
        </div>

        <div className="space-y-2.5 pt-2">
          <button
            type="button"
            disabled={loading !== null}
            onClick={() => submitOrder("paystack")}
            className="w-full rounded-lg bg-[#ff6b1a] py-3 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#e55a10] disabled:opacity-60"
          >
            {loading === "paystack"
              ? "Redirecting to Paystack..."
              : `Pay ${formatMoney(totalKobo)} with Paystack`}
          </button>

          <button
            type="button"
            disabled={loading !== null}
            onClick={() => submitOrder("whatsapp")}
            className="w-full rounded-lg bg-[#25D366] py-3 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#1ebe5d] disabled:opacity-60"
          >
            {loading === "whatsapp"
              ? "Opening WhatsApp..."
              : "Order via WhatsApp"}
          </button>
        </div>
      </div>
    </div>
  );
}
