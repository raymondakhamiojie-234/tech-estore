import { prisma } from "@/lib/prisma";
import { canUse, getMaxProducts } from "@/lib/tier";
import { AdminProductsClient } from "@/components/AdminProductsClient";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const [products, categories] = await Promise.all([
    prisma.product.findMany({
      include: { category: { select: { id: true, name: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.category.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
  ]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-neutral-900">Products</h1>
      <AdminProductsClient
        products={products}
        categories={categories}
        maxProducts={getMaxProducts()}
        showStock={canUse("stockTracking")}
      />
    </div>
  );
}
