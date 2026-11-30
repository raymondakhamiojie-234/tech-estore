"use client";

import Link from "next/link";
import { X, Plus, Minus, Trash2 } from "lucide-react";
import { useCart } from "./CartProvider";
import { formatMoney } from "@/lib/money";

export function CartDrawer() {
  const {
    items,
    isOpen,
    setIsOpen,
    updateQty,
    removeItem,
    subtotalKobo,
  } = useCart();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-xs">
      <div className="flex h-full w-full max-w-md flex-col border-l border-white/10 bg-[#14171c] text-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <h2 className="font-display text-base font-bold uppercase tracking-wider">
            Your Cart ({items.reduce((s, i) => s + i.qty, 0)})
          </h2>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="rounded-lg border border-white/10 p-1.5 text-neutral-400 hover:border-white/30 hover:text-white"
            aria-label="Close cart"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <p className="text-sm text-neutral-400">
                Your cart is currently empty.
              </p>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="mt-4 rounded-lg bg-[#ff6b1a] px-5 py-2 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#e55a10]"
              >
                Continue Shopping
              </button>
            </div>
          ) : (
            <ul className="space-y-4">
              {items.map((item) => (
                <li
                  key={`${item.productId}-${item.selectedVariant || "default"}`}
                  className="flex gap-3 border-b border-white/10 pb-4"
                >
                  <img
                    src={item.image || "https://placehold.co/120x120?text=Item"}
                    alt={item.name}
                    className="h-20 w-20 rounded-lg bg-[#1a1d24] object-cover"
                  />
                  <div className="flex flex-1 flex-col justify-between">
                    <div>
                      <Link
                        href={`/products/${item.slug}`}
                        onClick={() => setIsOpen(false)}
                        className="text-sm font-semibold text-white hover:text-[#ff6b1a]"
                      >
                        {item.name}
                      </Link>
                      {item.selectedVariant && (
                        <p className="text-xs text-neutral-400">
                          {item.selectedVariant}
                        </p>
                      )}
                      <p className="mt-0.5 text-sm font-bold text-[#ff6b1a]">
                        {formatMoney(item.priceKobo)}
                      </p>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 rounded-md border border-white/15 bg-[#1a1d24] px-2 py-1">
                        <button
                          type="button"
                          onClick={() =>
                            updateQty(
                              item.productId,
                              item.selectedVariant,
                              item.qty - 1
                            )
                          }
                          aria-label="Decrease quantity"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-5 text-center text-xs font-semibold">
                          {item.qty}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQty(
                              item.productId,
                              item.selectedVariant,
                              item.qty + 1
                            )
                          }
                          aria-label="Increase quantity"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          removeItem(item.productId, item.selectedVariant)
                        }
                        className="text-neutral-500 hover:text-red-500"
                        aria-label="Remove item"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="space-y-3 border-t border-white/10 p-5">
            <div className="flex items-center justify-between text-base font-bold">
              <span>Subtotal</span>
              <span>{formatMoney(subtotalKobo)}</span>
            </div>
            <p className="text-xs text-neutral-400">
              Delivery fee &amp; discounts calculated at checkout.
            </p>
            <Link
              href="/checkout"
              onClick={() => setIsOpen(false)}
              className="block w-full rounded-lg bg-[#ff6b1a] py-3 text-center text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#e55a10]"
            >
              Proceed to Checkout →
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
