"use client";

import Link from "next/link";
import { ShoppingCart, Star } from "lucide-react";
import { formatMoney } from "@/lib/money";
import { useCart } from "./CartProvider";

interface ProductCardProps {
  product: {
    id: string;
    name: string;
    slug: string;
    price: number;
    images: string[];
    stock: number;
    category: { name: string };
  };
  showStock?: boolean;
  badge?: "NEW" | "SALE";
}

export function ProductCard({ product, showStock, badge }: ProductCardProps) {
  const { addItem } = useCart();
  const image =
    product.images[0] || "https://placehold.co/600x600?text=Hardware";
  const outOfStock = showStock && product.stock <= 0;

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    if (outOfStock) return;
    addItem(
      {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        priceKobo: product.price,
        image,
      },
      1
    );
  };

  return (
    <div className="group flex flex-col overflow-hidden rounded-xl border border-white/10 bg-[#14171c] p-3.5 transition hover:border-[#ff6b1a]/60">
      <Link
        href={`/products/${product.slug}`}
        className="relative aspect-square w-full overflow-hidden rounded-lg bg-[#1a1d24]"
      >
        <img
          src={image}
          alt={product.name}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
        />
        {badge && !outOfStock && (
          <span
            className={`absolute left-2.5 top-2.5 rounded px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white ${
              badge === "SALE" ? "bg-red-600" : "bg-[#ff6b1a]"
            }`}
          >
            {badge}
          </span>
        )}
        {outOfStock && (
          <span className="absolute left-2.5 top-2.5 rounded bg-black/80 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-neutral-300">
            Out of Stock
          </span>
        )}
      </Link>

      <div className="mt-3 flex flex-1 flex-col justify-between">
        <div>
          <Link
            href={`/products/${product.slug}`}
            className="line-clamp-1 text-sm font-semibold text-white transition hover:text-[#ff6b1a]"
          >
            {product.name}
          </Link>

          <p className="mt-1 text-sm font-bold text-white">
            {formatMoney(product.price)}
          </p>

          <div className="mt-1.5 flex items-center gap-1">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                className="h-3 w-3 fill-[#ff6b1a] text-[#ff6b1a]"
              />
            ))}
            <span className="ml-1 text-[11px] text-neutral-500">
              ({product.category.name})
            </span>
          </div>
        </div>

        <div className="mt-3 flex items-center gap-2">
          <button
            type="button"
            disabled={outOfStock}
            onClick={handleQuickAdd}
            className="flex-1 rounded-md bg-[#ff6b1a] py-2 text-[11px] font-bold uppercase tracking-wider text-white transition hover:bg-[#e55a10] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {outOfStock ? "Out of Stock" : "Add to Cart"}
          </button>
          <button
            type="button"
            disabled={outOfStock}
            onClick={handleQuickAdd}
            aria-label={`Quick add ${product.name}`}
            className="flex h-8 w-8 items-center justify-center rounded-md border border-white/15 bg-[#1a1d24] text-neutral-200 transition hover:border-[#ff6b1a] hover:text-[#ff6b1a] disabled:opacity-50"
          >
            <ShoppingCart className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
