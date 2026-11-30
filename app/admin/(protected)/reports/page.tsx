import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { canUse } from "@/lib/tier";
import { formatMoney } from "@/lib/money";

export const dynamic = "force-dynamic";

export default async function AdminReportsPage() {
  if (!canUse("reports")) {
    redirect("/admin");
  }

  const [paidOrders, topItems] = await Promise.all([
    prisma.order.findMany({
      where: { status: { in: ["PAID", "SHIPPED", "DELIVERED"] } },
      select: { total: true, createdAt: true },
    }),
    prisma.orderItem.groupBy({
      by: ["productName"],
      where: { order: { status: { in: ["PAID", "SHIPPED", "DELIVERED"] } } },
      _sum: { qty: true, priceAtPurchase: true },
      orderBy: { _sum: { qty: "desc" } },
      take: 10,
    }),
  ]);

  const totalRevenue = paidOrders.reduce((s, o) => s + o.total, 0);
  const avgOrder =
    paidOrders.length > 0 ? Math.round(totalRevenue / paidOrders.length) : 0;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-neutral-900">Sales Reports</h1>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-neutral-200 bg-white p-5">
          <p className="text-xs font-semibold uppercase text-neutral-400">
            Total Paid Revenue
          </p>
          <p className="mt-2 text-2xl font-bold">{formatMoney(totalRevenue)}</p>
        </div>
        <div className="rounded-2xl border border-neutral-200 bg-white p-5">
          <p className="text-xs font-semibold uppercase text-neutral-400">
            Paid Orders
          </p>
          <p className="mt-2 text-2xl font-bold">{paidOrders.length}</p>
        </div>
        <div className="rounded-2xl border border-neutral-200 bg-white p-5">
          <p className="text-xs font-semibold uppercase text-neutral-400">
            Average Order Value
          </p>
          <p className="mt-2 text-2xl font-bold">{formatMoney(avgOrder)}</p>
        </div>
      </div>

      <div className="rounded-2xl border border-neutral-200 bg-white p-5">
        <h2 className="mb-4 text-base font-bold text-neutral-900">
          Top Selling Products
        </h2>
        {topItems.length === 0 ? (
          <p className="text-sm text-neutral-500">No paid orders yet.</p>
        ) : (
          <ul className="divide-y divide-neutral-100 text-sm">
            {topItems.map((item) => (
              <li key={item.productName} className="flex justify-between py-2.5">
                <span className="font-medium">{item.productName}</span>
                <span className="text-neutral-600">
                  {item._sum.qty || 0} sold
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
