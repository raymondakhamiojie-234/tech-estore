"use client";

import { useState } from "react";
import { ShoppingCart } from "lucide-react";
import { useCart } from "./CartProvider";
import { WhatsAppButton } from "./WhatsAppButton";
import { formatMoney } from "@/lib/money";

interface VariantGroup {
  name: string;
  options: string[];
}

interface ProductDetailClientProps {
  product: {
    id: string;
    slug: string;
    name: string;
    price: number;
    images: string[];
    description: string;
    stock: number;
    categoryName: string;
    variants: VariantGroup[] | null;
  };
  showStock: boolean;
  whatsappInquiryUrl: string;
}

export function ProductDetailClient({
  product,
  showStock,
  whatsappInquiryUrl,
}: ProductDetailClientProps) {
  const { addItem } = useCart();
  const [selectedImage, setSelectedImage] = useState(
    product.images[0] || "https://placehold.co/800x800?text=Hardware"
  );
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>(
    () => {
      const init: Record<string, string> = {};
      if (product.variants) {
        for (const group of product.variants) {
          if (group.options.length > 0) init[group.name] = group.options[0];
        }
      }
      return init;
    }
  );
  const [qty, setQty] = useState(1);

  const outOfStock = showStock && product.stock <= 0;
  const variantLabel = product.variants
    ? product.variants
        .map((g) => `${g.name}: ${selectedOptions[g.name] || ""}`)
        .join(", ")
    : null;

  const handleAdd = () => {
    addItem(
      {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        priceKobo: product.price,
        image: selectedImage,
        selectedVariant: variantLabel,
      },
      qty
    );
  };

  return (
    <div className="grid gap-8 md:grid-cols-2 lg:gap-12">
      <div className="space-y-3">
        <div className="aspect-square overflow-hidden rounded-2xl border border-white/10 bg-[#14171c] p-3">
          <img
            src={selectedImage}
            alt={product.name}
            className="h-full w-full rounded-xl object-cover"
          />
        </div>
        {product.images.length > 1 && (
          <div className="flex gap-2 overflow-x-auto">
            {product.images.map((img) => (
              <button
                key={img}
                type="button"
                onClick={() => setSelectedImage(img)}
                className={`h-16 w-16 overflow-hidden rounded-lg border-2 ${
                  selectedImage === img
                    ? "border-[#ff6b1a]"
                    : "border-transparent opacity-65"
                }`}
              >
                <img src={img} alt="" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-col justify-center space-y-5">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#ff6b1a]">
            {product.categoryName}
          </p>
          <h1 className="mt-1.5 font-display text-3xl font-bold text-white sm:text-4xl">
            {product.name}
          </h1>
          <p className="mt-3 text-2xl font-bold text-white">
            {formatMoney(product.price)}
          </p>
        </div>

        <p className="text-sm leading-relaxed text-neutral-300">
          {product.description}
        </p>

        {product.variants && product.variants.length > 0 && (
          <div className="space-y-3">
            {product.variants.map((group) => (
              <div key={group.name}>
                <label className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                  {group.name}
                </label>
                <div className="mt-1.5 flex flex-wrap gap-2">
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
                        className={`rounded-lg border px-3.5 py-2 text-xs font-semibold uppercase tracking-wider transition ${
                          active
                            ? "border-[#ff6b1a] bg-[#ff6b1a] text-white"
                            : "border-white/15 bg-[#14171c] text-neutral-300 hover:border-white/35"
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

        {showStock && (
          <p
            className={`text-xs font-semibold ${
              outOfStock ? "text-red-400" : "text-emerald-400"
            }`}
          >
            {outOfStock
              ? "Currently out of stock"
              : `${product.stock} units in stock`}
          </p>
        )}

        <div className="flex flex-col gap-3 pt-2 sm:flex-row">
          <div className="flex items-center justify-between rounded-lg border border-white/15 bg-[#14171c] px-3 py-2 sm:w-28">
            <button
              type="button"
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              className="px-2 text-lg font-medium text-neutral-300 hover:text-white"
            >
              −
            </button>
            <span className="text-sm font-semibold text-white">{qty}</span>
            <button
              type="button"
              onClick={() => setQty((q) => q + 1)}
              className="px-2 text-lg font-medium text-neutral-300 hover:text-white"
            >
              +
            </button>
          </div>

          <button
            type="button"
            disabled={outOfStock}
            onClick={handleAdd}
            className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#ff6b1a] px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#e55a10] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ShoppingCart className="h-4 w-4" />
            <span>{outOfStock ? "Out of Stock" : "Add to Cart"}</span>
          </button>
        </div>

        <WhatsAppButton
          href={whatsappInquiryUrl}
          label="Ask about this item on WhatsApp"
          className="w-full rounded-lg"
        />
      </div>
    </div>
  );
}
