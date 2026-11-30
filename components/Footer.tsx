import Link from "next/link";
import { Send } from "lucide-react";
import { storeConfig } from "@/store.config";
import { normalizeWhatsAppNumber } from "@/lib/whatsapp";

export function Footer() {
  const waUrl = `https://wa.me/${normalizeWhatsAppNumber(
    storeConfig.contact.whatsappNumber
  )}`;

  return (
    <footer className="mt-auto border-t border-white/10 bg-[#090a0c] text-neutral-400">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-5">
        <div className="space-y-3 lg:col-span-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-[#ff6b1a] font-display text-sm font-bold text-white">
              TH
            </div>
            <div>
              <p className="font-display text-base font-bold text-white">
                {storeConfig.name}
              </p>
              <p className="text-[9px] tracking-[0.15em] text-neutral-500">
                {storeConfig.tagline}
              </p>
            </div>
          </div>
          <p className="max-w-xs text-xs leading-relaxed text-neutral-400">
            {storeConfig.description}
          </p>
          <p className="text-xs text-neutral-500">{storeConfig.contact.address}</p>
        </div>

        <div className="space-y-2.5 text-xs">
          <p className="font-semibold uppercase tracking-wider text-white">
            Shop
          </p>
          <ul className="space-y-2">
            <li>
              <Link href="/" className="hover:text-[#ff6b1a]">
                All Products
              </Link>
            </li>
            <li>
              <Link href="/category/desktop-pcs" className="hover:text-[#ff6b1a]">
                Desktop PCs
              </Link>
            </li>
            <li>
              <Link href="/category/laptops" className="hover:text-[#ff6b1a]">
                Laptops
              </Link>
            </li>
            <li>
              <Link href="/category/accessories" className="hover:text-[#ff6b1a]">
                PC &amp; Laptop Accessories
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-2.5 text-xs">
          <p className="font-semibold uppercase tracking-wider text-white">
            Support
          </p>
          <ul className="space-y-2">
            <li>
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#ff6b1a]"
              >
                WhatsApp Support
              </a>
            </li>
            <li>
              <a
                href={`mailto:${storeConfig.contact.email}`}
                className="hover:text-[#ff6b1a]"
              >
                {storeConfig.contact.email}
              </a>
            </li>
            <li>
              <Link href="/checkout" className="hover:text-[#ff6b1a]">
                Checkout
              </Link>
            </li>
            <li>
              <Link href="/admin" className="hover:text-[#ff6b1a]">
                Admin Portal
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-3 text-xs">
          <p className="font-semibold uppercase tracking-wider text-white">
            Stay Connected
          </p>
          <p className="text-neutral-400">
            Get alerts on new RTX builds, MacBooks &amp; flash deals.
          </p>
          <div className="flex overflow-hidden rounded-lg border border-white/10 bg-[#14171c]">
            <input
              type="email"
              placeholder="Enter your email"
              className="w-full bg-transparent px-3 py-2 text-xs text-white placeholder:text-neutral-500 focus:outline-none"
            />
            <Link
              href="/#featured"
              aria-label="Subscribe"
              className="flex items-center justify-center bg-[#ff6b1a] px-3 text-white hover:bg-[#e55a10]"
            >
              <Send className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-4 text-[11px] text-neutral-500 sm:flex-row sm:px-6">
          <p>
            © {new Date().getFullYear()} {storeConfig.name}. All rights reserved.
          </p>
          <div className="flex items-center gap-2">
            <span className="rounded border border-white/15 bg-[#14171c] px-2 py-0.5 font-semibold text-neutral-300">
              PAYSTACK
            </span>
            <span className="rounded border border-white/15 bg-[#14171c] px-2 py-0.5 font-semibold text-neutral-300">
              VISA
            </span>
            <span className="rounded border border-white/15 bg-[#14171c] px-2 py-0.5 font-semibold text-neutral-300">
              MASTERCARD
            </span>
            <span className="rounded border border-white/15 bg-[#14171c] px-2 py-0.5 font-semibold text-neutral-300">
              VERVE
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
