import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { canUse } from "@/lib/tier";
import { AdminOrdersClient } from "@/components/AdminOrdersClient";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage() {
  if (!canUse("adminOrders")) {
    redirect("/admin");
  }

  const orders = await prisma.order.findMany({
    include: { _count: { select: { items: true } } },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-neutral-900">Orders</h1>
      <AdminOrdersClient
        orders={orders.map((o) => ({
          id: o.id,
          orderNumber: o.orderNumber,
          customerName: o.customerName,
          customerPhone: o.customerPhone,
          zoneName: o.zoneName,
          total: o.total,
          status: o.status,
          paymentMethod: o.paymentMethod,
          createdAt: o.createdAt.toISOString(),
          itemsCount: o._count.items,
        }))}
      />
    </div>
  );
}
