"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { formatMoney } from "@/lib/money";
import { useCart } from "./CartProvider";
import { Showroom3D } from "./Showroom3D";

interface VariantGroup {
  name: string;
  options: string[];
}

export interface ShowroomProduct {
  id: string;
  slug: string;
  name: string;
  price: number;
  images: string[];
  description: string;
  stock: number;
  categoryName: string;
  variants: VariantGroup[] | null;
}

export function ShowroomHero({
  products,
  showStock,
}: {
  products: ShowroomProduct[];
  showStock: boolean;
}) {
  const { addItem, setIsOpen, totalItems } = useCart();
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [viewRotation, setViewRotation] = useState<number>(0);
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>(
    {}
  );
  const [qty, setQty] = useState(1);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  if (products.length === 0) return null;

  const activeProduct =
    selectedIndex !== null ? products[selectedIndex] : null;

  const selectProduct = (idx: number | null) => {
    setSelectedIndex(idx);
    setViewRotation(0);
    setQty(1);
    if (idx !== null) {
      const p = products[idx];
      const nextOpts: Record<string, string> = {};
      if (p.variants) {
        for (const g of p.variants) {
          if (g.options[0]) nextOpts[g.name] = g.options[0];
        }
      }
      setSelectedOptions(nextOpts);
    }
  };

  const handleAddToBag = () => {
    if (!activeProduct) return;
    const variantLabel = activeProduct.variants
      ? activeProduct.variants
          .map((g) => `${g.name}: ${selectedOptions[g.name] || ""}`)
          .join(", ")
      : null;

    addItem(
      {
        productId: activeProduct.id,
        slug: activeProduct.slug,
        name: activeProduct.name,
        priceKobo: activeProduct.price,
        image: activeProduct.images[0] || "",
        selectedVariant: variantLabel,
      },
      qty
    );

    setToastMsg(
      `${activeProduct.name}${variantLabel ? ` · ${variantLabel}` : ""} added to your bag`
    );
    setTimeout(() => setToastMsg(null), 4000);
  };

  const outOfStock =
    !!activeProduct && showStock && activeProduct.stock <= 0;

  return (
    <section className="relative h-[calc(100svh-3.5rem)] min-h-[600px] w-full overflow-hidden border-b border-[#15171a]/15">
      {/* 3D WebGL Canvas */}
      <div className="absolute inset-0">
        <Showroom3D
          items={products.map((p) => ({
            id: p.id,
            name: p.name,
            slug: p.slug,
            price: p.price,
            categoryName: p.categoryName,
            image: p.images[0] || "",
          }))}
          selectedIndex={selectedIndex}
          onSelectIndex={selectProduct}
          viewRotation={viewRotation}
        />
      </div>

      <div className="studio-grain pointer-events-none absolute inset-0" />

      {/* Transient Hangar-style top-center toast */}
      {toastMsg && (
        <div className="fixed left-1/2 top-16 z-50 flex -translate-x-1/2 items-center gap-3 bg-[#15171a] px-4 py-2.5 text-xs text-white shadow-lg">
          <span className="font-mono uppercase tracking-wider">{toastMsg}</span>
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            className="bg-white px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-[#15171a]"
          >
            View bag ({totalItems})
          </button>
        </div>
      )}

      {/* Top-left floating HUD */}
      <div className="pointer-events-none absolute left-4 top-5 z-20 sm:left-8">
        {activeProduct ? (
          <button
            type="button"
            onClick={() => selectProduct(null)}
            className="pointer-events-auto inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-[#15171a] transition hover:text-[#ff5a1f]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to the bench</span>
          </button>
        ) : (
          <div className="flex items-center gap-2.5 font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-[#15171a]">
            <span className="inline-block h-2.5 w-2.5 bg-[#ff5a1f]" />
            <span>BENCH 01</span>
            <span className="text-[#15171a]/50">
              {String(products.length).padStart(2, "0")} PIECES · DRAG OR CLICK TO INSPECT
            </span>
          </div>
        )}
      </div>

      {/* Right-side Borderless Hangar Overlay Panel when a 3D unit is selected */}
      {activeProduct && selectedIndex !== null && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex justify-end p-5 sm:p-8 lg:inset-y-0 lg:items-center">
          <div className="pointer-events-auto w-full max-w-[430px] space-y-4 bg-[#c6c9cd]/85 p-5 backdrop-blur-md lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
            <div className="flex items-center gap-3 font-mono text-[11px] font-semibold uppercase tracking-[0.1em]">
              <span className="text-[#ff5a1f]">
                {String(selectedIndex + 1).padStart(2, "0")} /{" "}
                {String(products.length).padStart(2, "0")}
              </span>
              <span className="text-[#15171a]/65">
                {activeProduct.categoryName}
              </span>
            </div>

            <h1 className="text-4xl font-extrabold leading-[0.9] tracking-[-0.055em] text-[#15171a] sm:text-5xl">
              {activeProduct.name}
            </h1>

            <p className="font-mono text-[11px] uppercase leading-relaxed tracking-[0.06em] text-[#15171a]/80">
              {activeProduct.description}
            </p>

            {activeProduct.variants && activeProduct.variants.length > 0 && (
              <div className="space-y-2.5 pt-1">
                {activeProduct.variants.map((group) => (
                  <div key={group.name}>
                    <p className="mb-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[#15171a]/60">
                      {group.name}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {group.options.map((opt) => {
                        const active = selectedOptions[group.name] === opt;
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() =>
                              setSelectedOptions((prev) => ({
                                ...prev,
                                [group.name]: opt,
                              }))
                            }
                            className={`border px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.06em] transition ${
                              active
                                ? "border-[#15171a] bg-[#15171a] text-white"
                                : "border-[#15171a]/30 bg-transparent text-[#15171a] hover:border-[#15171a]"
                            }`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="flex items-stretch gap-2 pt-1">
              <div className="flex items-center border border-[#15171a]/30 font-mono text-xs">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="px-3 py-4 hover:bg-[#15171a]/10"
                  aria-label="Decrease quantity"
                >
                  −
                </button>
                <span className="w-8 text-center font-semibold">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => q + 1)}
                  className="px-3 py-4 hover:bg-[#15171a]/10"
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                disabled={outOfStock}
                onClick={handleAddToBag}
                className="flex flex-1 items-center justify-between bg-[#ff5a1f] px-5 py-4 font-mono text-xs font-bold uppercase tracking-[0.08em] text-white transition hover:bg-[#15171a] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <span>{outOfStock ? "Out of Stock" : "Add to bag"}</span>
                <span>{formatMoney(activeProduct.price * qty)}</span>
              </button>
            </div>

            {/* 3D Rotation View Controls (FRONT / SIDE / BACK + OR DRAG IT ROUND + DETAILS →) */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#15171a]/15 pt-3">
              <div className="flex items-center gap-1">
                {[
                  { label: "FRONT", rot: 0 },
                  { label: "SIDE", rot: Math.PI / 2 },
                  { label: "BACK", rot: Math.PI },
                ].map((v) => (
                  <button
                    key={v.label}
                    type="button"
                    onClick={() => setViewRotation(v.rot)}
                    className={`border px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] transition ${
                      Math.abs(viewRotation - v.rot) < 0.2
                        ? "border-[#15171a] bg-[#15171a] text-white"
                        : "border-[#15171a]/30 text-[#15171a] hover:border-[#15171a]"
                    }`}
                  >
                    {v.label}
                  </button>
                ))}
                <span className="ml-2 hidden font-mono text-[10px] uppercase tracking-[0.08em] text-[#15171a]/55 sm:inline">
                  OR DRAG IT ROUND
                </span>
              </div>

              <Link
                href={`/products/${activeProduct.slug}`}
                className="inline-flex items-center gap-1 font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[#15171a] hover:text-[#ff5a1f]"
              >
                <span>Details</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
