import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { canUse, getMaxProducts, getTierConfig } from "@/lib/tier";
import { formatMoney } from "@/lib/money";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const tier = getTierConfig();
  const maxProducts = getMaxProducts();

  const [productCount, orderCount, paidRevenueAgg] = await Promise.all([
    prisma.product.count(),
    prisma.order.count(),
    prisma.order.aggregate({
      where: { status: { in: ["PAID", "SHIPPED", "DELIVERED"] } },
      _sum: { total: true },
    }),
  ]);

  const revenue = paidRevenueAgg._sum.total || 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-neutral-900">Dashboard</h1>
        <p className="text-sm text-neutral-500">
          Current Plan: <strong>{tier.label}</strong>
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-neutral-200 bg-white p-5">
          <p className="text-xs font-semibold uppercase text-neutral-400">
            Products
          </p>
          <p className="mt-2 text-2xl font-bold text-neutral-900">
            {productCount}
            {maxProducts !== null ? ` / ${maxProducts}` : ""}
          </p>
          <Link
            href="/admin/products"
            className="mt-3 inline-block text-xs font-medium text-neutral-600 underline"
          >
            Manage products
          </Link>
        </div>

        <div className="rounded-2xl border border-neutral-200 bg-white p-5">
          <p className="text-xs font-semibold uppercase text-neutral-400">
            Total Orders
          </p>
          <p className="mt-2 text-2xl font-bold text-neutral-900">{orderCount}</p>
          {canUse("adminOrders") ? (
            <Link
              href="/admin/orders"
              className="mt-3 inline-block text-xs font-medium text-neutral-600 underline"
            >
              View orders
            </Link>
          ) : (
            <p className="mt-3 text-xs text-neutral-400">
              Upgrade to Growth for order management
            </p>
          )}
        </div>

        <div className="rounded-2xl border border-neutral-200 bg-white p-5">
          <p className="text-xs font-semibold uppercase text-neutral-400">
            Paid Revenue
          </p>
          <p className="mt-2 text-2xl font-bold text-neutral-900">
            {formatMoney(revenue)}
          </p>
          {canUse("reports") ? (
            <Link
              href="/admin/reports"
              className="mt-3 inline-block text-xs font-medium text-neutral-600 underline"
            >
              View reports
            </Link>
          ) : (
            <p className="mt-3 text-xs text-neutral-400">
              Upgrade to Pro for sales reports
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
