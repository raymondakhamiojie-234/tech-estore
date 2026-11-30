import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { canUse } from "@/lib/tier";
import { ProductCard } from "@/components/ProductCard";

export const dynamic = "force-dynamic";

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const category = await prisma.category.findUnique({
    where: { slug },
    include: {
      products: {
        where: { active: true },
        include: { category: true },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!category) notFound();

  const showStock = canUse("stockTracking");

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="mb-8 border-b border-white/10 pb-4">
        <p className="text-xs font-bold uppercase tracking-widest text-[#ff6b1a]">
          Category · {category.products.length} Units
        </p>
        <h1 className="mt-1 font-display text-3xl font-bold uppercase tracking-tight text-white sm:text-4xl">
          {category.name}
        </h1>
      </div>

      {category.products.length === 0 ? (
        <p className="rounded-xl border border-dashed border-white/15 bg-[#14171c] p-10 text-center text-sm text-neutral-400">
          No products in this category yet.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {category.products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              showStock={showStock}
            />
          ))}
        </div>
      )}
    </div>
  );
}
