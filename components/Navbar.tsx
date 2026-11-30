"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ShoppingCart,
  Search,
  User,
  Menu,
  X,
  Truck,
  Headphones,
} from "lucide-react";
import { useState } from "react";
import { storeConfig } from "@/store.config";
import { useCart } from "./CartProvider";

interface CategoryLink {
  id: string;
  name: string;
  slug: string;
}

export function Navbar({ categories }: { categories: CategoryLink[] }) {
  const { totalItems, setIsOpen } = useCart();
  const [mobileMenu, setMobileMenu] = useState(false);
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 bg-[#0e1013]/95 backdrop-blur-md">
      {/* Top utility announcement bar */}
      <div className="border-b border-white/10 bg-[#090a0c] text-[11px] text-neutral-400">
        <div className="mx-auto flex h-8 max-w-7xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2">
            <Truck className="h-3.5 w-3.5 text-[#ff6b1a]" />
            <span>Nationwide Insured Delivery on PCs &amp; Laptops</span>
          </div>
          <div className="hidden items-center gap-2 sm:flex">
            <Headphones className="h-3.5 w-3.5 text-[#ff6b1a]" />
            <span>Need help? {storeConfig.contact.email}</span>
          </div>
        </div>
      </div>

      {/* Main header */}
      <div className="border-b border-white/10">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenu((v) => !v)}
              className="rounded-md border border-white/15 p-1.5 text-neutral-300 hover:border-white/30 md:hidden"
              aria-label="Toggle menu"
            >
              {mobileMenu ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>

            <Link href="/" className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-md bg-[#ff6b1a] font-display text-sm font-bold text-white">
                TH
              </div>
              <div className="leading-none">
                <span className="block font-display text-base font-bold tracking-wide text-white">
                  {storeConfig.logoText}
                </span>
                <span className="hidden text-[9px] font-medium tracking-[0.16em] text-neutral-400 sm:block">
                  {storeConfig.tagline}
                </span>
              </div>
            </Link>
          </div>

          <nav className="hidden items-center gap-7 text-xs font-semibold uppercase tracking-wider md:flex">
            <Link
              href="/"
              className={`py-1 transition ${
                pathname === "/"
                  ? "border-b-2 border-[#ff6b1a] text-[#ff6b1a]"
                  : "text-neutral-300 hover:text-white"
              }`}
            >
              Home
            </Link>
            <Link
              href="/#featured"
              className="py-1 text-neutral-300 transition hover:text-white"
            >
              Shop
            </Link>
            {categories.map((c) => {
              const active = pathname === `/category/${c.slug}`;
              return (
                <Link
                  key={c.id}
                  href={`/category/${c.slug}`}
                  className={`py-1 transition ${
                    active
                      ? "border-b-2 border-[#ff6b1a] text-[#ff6b1a]"
                      : "text-neutral-300 hover:text-white"
                  }`}
                >
                  {c.name}
                </Link>
              );
            })}
            <Link
              href="/#deals"
              className="py-1 text-neutral-300 transition hover:text-white"
            >
              Deals
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/#featured"
              aria-label="Browse products"
              className="hidden rounded-lg p-2 text-neutral-300 transition hover:bg-white/5 hover:text-white sm:inline-flex"
            >
              <Search className="h-4 w-4" />
            </Link>
            <Link
              href="/admin"
              aria-label="Admin"
              className="rounded-lg p-2 text-neutral-300 transition hover:bg-white/5 hover:text-white"
            >
              <User className="h-4 w-4" />
            </Link>
            <button
              type="button"
              onClick={() => setIsOpen(true)}
              className="relative rounded-lg p-2 text-neutral-200 transition hover:bg-white/5 hover:text-white"
              aria-label="Open cart"
            >
              <ShoppingCart className="h-5 w-5" />
              {totalItems > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#ff6b1a] px-1 text-[10px] font-bold text-white">
                  {totalItems}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {mobileMenu && (
        <div className="border-b border-white/10 bg-[#14171c] px-4 py-3 md:hidden">
          <div className="flex flex-col gap-2 text-xs font-semibold uppercase tracking-wider text-neutral-300">
            <Link
              href="/"
              onClick={() => setMobileMenu(false)}
              className="py-1.5 hover:text-[#ff6b1a]"
            >
              Home
            </Link>
            {categories.map((c) => (
              <Link
                key={c.id}
                href={`/category/${c.slug}`}
                onClick={() => setMobileMenu(false)}
                className="py-1.5 hover:text-[#ff6b1a]"
              >
                {c.name}
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
