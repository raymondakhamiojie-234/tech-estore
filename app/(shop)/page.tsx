import Link from "next/link";
import {
  ShieldCheck,
  Truck,
  RotateCcw,
  Headphones,
  ArrowRight,
  Star,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { canUse } from "@/lib/tier";
import { ProductCard } from "@/components/ProductCard";
import { ScrollReveal } from "@/components/ScrollReveal";
import { ParallaxBox } from "@/components/ParallaxBox";

export const dynamic = "force-dynamic";

const TESTIMONIALS = [
  {
    quote:
      "Amazing build quality and super fast delivery to Lekki! My RTX workstation arrived tested and ready to work.",
    name: "Tunde A.",
    role: "Verified Buyer",
  },
  {
    quote:
      "Genuine MacBook Pro, sealed box, and responsive WhatsApp support. Easily my go-to store for hardware.",
    name: "Chidinma O.",
    role: "Verified Buyer",
  },
  {
    quote:
      "Great prices on mechanical keyboards and Thunderbolt docks. Paystack checkout was instant and smooth.",
    name: "Ibrahim K.",
    role: "Verified Buyer",
  },
];

export default async function HomePage() {
  const [categories, products] = await Promise.all([
    prisma.category.findMany({
      include: {
        products: {
          where: { active: true },
          take: 1,
          select: { images: true },
        },
      },
      orderBy: { name: "asc" },
    }),
    prisma.product.findMany({
      where: { active: true },
      include: { category: true },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const showStock = canUse("stockTracking");
  const heroImage =
    products[0]?.images[0] ||
    "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?auto=format&fit=crop&w=1000&q=80";

  return (
    <div className="space-y-14 overflow-x-clip pb-16">
      {/* 1. HERO BANNER WITH PARALLAX */}
      <section className="relative overflow-hidden border-b border-white/10 bg-gradient-to-br from-[#0e1013] via-[#13161d] to-[#0b0c0e]">
        <ParallaxBox
          speed={0.18}
          className="pointer-events-none absolute -right-24 top-1/2 -translate-y-1/2"
        >
          <div className="h-[440px] w-[440px] rounded-full bg-[#ff6b1a]/25 blur-[120px]" />
        </ParallaxBox>

        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:py-16">
          <ScrollReveal direction="left" className="space-y-6 lg:col-span-6">
            <h1 className="font-display text-4xl font-bold uppercase leading-[1.02] tracking-tight text-white sm:text-5xl lg:text-6xl">
              UPGRADE TO{" "}
              <span className="block text-[#ff6b1a]">NEXT GEN</span>
            </h1>

            <p className="max-w-md text-sm leading-relaxed text-neutral-300 sm:text-base">
              Discover high-performance Desktop PCs, Laptops, and Studio
              Accessories engineered to power your workflow.
            </p>

            {/* 4 Trust Badges */}
            <div className="grid grid-cols-2 gap-3 pt-1 sm:grid-cols-4">
              <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wide text-neutral-300">
                <ShieldCheck className="h-4 w-4 shrink-0 text-[#ff6b1a]" />
                <span>Premium Quality</span>
              </div>
              <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wide text-neutral-300">
                <Truck className="h-4 w-4 shrink-0 text-[#ff6b1a]" />
                <span>Fast Delivery</span>
              </div>
              <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wide text-neutral-300">
                <RotateCcw className="h-4 w-4 shrink-0 text-[#ff6b1a]" />
                <span>Easy Returns</span>
              </div>
              <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wide text-neutral-300">
                <Headphones className="h-4 w-4 shrink-0 text-[#ff6b1a]" />
                <span>24/7 Support</span>
              </div>
            </div>

            <div className="pt-2">
              <Link
                href="#featured"
                className="inline-flex items-center gap-2 rounded-md bg-[#ff6b1a] px-6 py-3 text-xs font-bold uppercase tracking-wider text-white shadow-lg shadow-[#ff6b1a]/25 transition hover:bg-[#e55a10]"
              >
                <span>Shop Now</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </ScrollReveal>

          <div className="relative lg:col-span-6">
            <ParallaxBox speed={-0.1}>
              <ScrollReveal direction="scale" delayMs={100}>
                <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#14171c] p-3 shadow-2xl">
                  <div className="aspect-[16/10] overflow-hidden rounded-xl bg-[#1a1d24]">
                    <img
                      src={heroImage}
                      alt="Next-gen PC and laptop hardware"
                      className="h-full w-full object-cover transition duration-700 hover:scale-105"
                    />
                  </div>
                  <div className="mt-3 flex items-center justify-between px-1 text-xs text-neutral-400">
                    <span className="font-semibold text-white">
                      {products[0]?.name || "Creator Workstation Series"}
                    </span>
                    <span className="text-[#ff6b1a]">
                      In Stock · Ready to Ship
                    </span>
                  </div>
                </div>
              </ScrollReveal>
            </ParallaxBox>
          </div>
        </div>
      </section>

      {/* 2. SHOP BY CATEGORY */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <ScrollReveal>
          <div className="mb-6 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <h2 className="font-display text-lg font-bold uppercase tracking-wide text-white sm:text-xl">
                Shop by Category
              </h2>
              <span className="h-0.5 w-6 bg-[#ff6b1a]" />
            </div>
            <Link
              href="#featured"
              className="text-xs font-semibold text-neutral-400 transition hover:text-[#ff6b1a]"
            >
              View all categories &raquo;
            </Link>
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {categories.map((c, idx) => {
            const thumb =
              c.products[0]?.images[0] ||
              "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=600&q=80";
            return (
              <ScrollReveal key={c.id} delayMs={idx * 90}>
                <Link
                  href={`/category/${c.slug}`}
                  className="group flex items-center gap-4 rounded-xl border border-white/10 bg-[#14171c] p-3.5 transition hover:-translate-y-1 hover:border-[#ff6b1a]/60"
                >
                  <div className="h-20 w-24 shrink-0 overflow-hidden rounded-lg bg-[#1a1d24]">
                    <img
                      src={thumb}
                      alt={c.name}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                  </div>
                  <div>
                    <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white group-hover:text-[#ff6b1a]">
                      {c.name}
                    </h3>
                    <p className="mt-1 text-xs text-neutral-400">
                      Explore collection →
                    </p>
                  </div>
                </Link>
              </ScrollReveal>
            );
          })}
        </div>
      </section>

      {/* 3. FEATURED PRODUCTS */}
      <section id="featured" className="mx-auto max-w-7xl px-4 sm:px-6">
        <ScrollReveal>
          <div className="mb-6 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <h2 className="font-display text-lg font-bold uppercase tracking-wide text-white sm:text-xl">
                Featured Products
              </h2>
              <span className="h-0.5 w-6 bg-[#ff6b1a]" />
            </div>
            <span className="text-xs font-semibold text-neutral-400">
              {products.length} {products.length === 1 ? "item" : "items"}
            </span>
          </div>
        </ScrollReveal>

        {products.length === 0 ? (
          <div className="rounded-xl border border-dashed border-white/15 bg-[#14171c] p-12 text-center text-sm text-neutral-400">
            No products added yet. Log in to{" "}
            <Link href="/admin" className="text-[#ff6b1a] underline">
              Admin
            </Link>{" "}
            to add products.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {products.map((product, idx) => (
              <ScrollReveal key={product.id} delayMs={(idx % 4) * 75}>
                <ProductCard
                  product={product}
                  showStock={showStock}
                  badge={idx === 0 ? "NEW" : idx === 3 ? "SALE" : undefined}
                />
              </ScrollReveal>
            ))}
          </div>
        )}
      </section>

      {/* 4. LIMITED TIME OFFER BANNER WITH PARALLAX */}
      <section id="deals" className="mx-auto max-w-7xl px-4 sm:px-6">
        <ScrollReveal direction="scale">
          <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-r from-[#14171c] via-[#181b22] to-[#111318] p-6 sm:p-10">
            <ParallaxBox
              speed={0.15}
              className="pointer-events-none absolute -right-16 -top-16"
            >
              <div className="h-72 w-72 rounded-full bg-[#ff6b1a]/25 blur-[90px]" />
            </ParallaxBox>

            <div className="grid items-center gap-8 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-7">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#ff6b1a]">
                  Limited Time Offer
                </p>
                <h2 className="font-display text-3xl font-bold uppercase tracking-tight text-white sm:text-4xl">
                  Save up to <span className="text-[#ff6b1a]">30%</span>
                </h2>
                <p className="max-w-md text-sm text-neutral-300">
                  Use code{" "}
                  <span className="rounded bg-white/10 px-2 py-0.5 font-mono font-bold text-[#ff6b1a]">
                    WELCOME10
                  </span>{" "}
                  at checkout for instant savings on laptops, PCs, and
                  accessories.
                </p>

                {/* Countdown boxes */}
                <div className="flex flex-wrap gap-2.5 pt-1">
                  {[
                    { val: "02", label: "Days" },
                    { val: "14", label: "Hrs" },
                    { val: "36", label: "Mins" },
                    { val: "48", label: "Secs" },
                  ].map((box) => (
                    <div
                      key={box.label}
                      className="flex min-w-14 flex-col items-center rounded-lg border border-white/10 bg-[#0b0c0e] px-3 py-2"
                    >
                      <span className="font-display text-lg font-bold text-white">
                        {box.val}
                      </span>
                      <span className="text-[9px] font-semibold uppercase tracking-wider text-neutral-400">
                        {box.label}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="pt-2">
                  <Link
                    href="#featured"
                    className="inline-flex items-center gap-2 rounded-md bg-[#ff6b1a] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#e55a10]"
                  >
                    <span>Shop Deals</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-5">
                <ParallaxBox speed={-0.08}>
                  <div className="aspect-[16/10] overflow-hidden rounded-xl border border-white/10 bg-[#1a1d24]">
                    <img
                      src={
                        products[2]?.images[0] ||
                        "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=900&q=80"
                      }
                      alt="Featured laptop deal"
                      className="h-full w-full object-cover"
                    />
                  </div>
                </ParallaxBox>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* 5. TESTIMONIALS */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <ScrollReveal>
          <div className="mb-6 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <h2 className="font-display text-lg font-bold uppercase tracking-wide text-white sm:text-xl">
                What Our Customers Say
              </h2>
              <span className="h-0.5 w-6 bg-[#ff6b1a]" />
            </div>
          </div>
        </ScrollReveal>

        <div className="grid gap-4 md:grid-cols-3">
          {TESTIMONIALS.map((t, idx) => (
            <ScrollReveal key={t.name} delayMs={idx * 100}>
              <div className="flex h-full flex-col justify-between rounded-xl border border-white/10 bg-[#14171c] p-5 transition hover:-translate-y-1 hover:border-[#ff6b1a]/40">
                <div>
                  <div className="mb-3 flex items-center justify-between">
                    <span className="font-display text-2xl font-bold leading-none text-[#ff6b1a]">
                      &ldquo;
                    </span>
                    <div className="flex gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className="h-3.5 w-3.5 fill-[#ff6b1a] text-[#ff6b1a]"
                        />
                      ))}
                    </div>
                  </div>
                  <p className="text-xs leading-relaxed text-neutral-300 sm:text-sm">
                    {t.quote}
                  </p>
                </div>

                <div className="mt-5 flex items-center gap-3 border-t border-white/10 pt-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#ff6b1a]/20 text-xs font-bold text-[#ff6b1a]">
                    {t.name[0]}
                  </div>
                  <div>
                    <p className="text-xs font-bold text-white">{t.name}</p>
                    <p className="text-[11px] text-neutral-400">{t.role}</p>
                  </div>
                </div>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </section>
    </div>
  );
}
