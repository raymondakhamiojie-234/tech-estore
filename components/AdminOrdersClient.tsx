"use client";

import { useRouter } from "next/navigation";
import { formatMoney } from "@/lib/money";

interface OrderRow {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  zoneName: string;
  total: number;
  status: string;
  paymentMethod: string;
  createdAt: string;
  itemsCount: number;
}

const STATUSES = ["PENDING", "PAID", "SHIPPED", "DELIVERED", "CANCELLED"];

export function AdminOrdersClient({ orders }: { orders: OrderRow[] }) {
  const router = useRouter();

  const updateStatus = async (id: string, status: string) => {
    await fetch(`/api/admin/orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    router.refresh();
  };

  return (
    <div className="overflow-x-auto rounded-2xl border border-neutral-200 bg-white">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-neutral-200 bg-neutral-50 text-xs uppercase text-neutral-500">
          <tr>
            <th className="px-4 py-3">Order</th>
            <th className="px-4 py-3">Customer</th>
            <th className="px-4 py-3">Delivery</th>
            <th className="px-4 py-3">Items</th>
            <th className="px-4 py-3">Total</th>
            <th className="px-4 py-3">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-neutral-100">
          {orders.map((o) => (
            <tr key={o.id}>
              <td className="px-4 py-3">
                <p className="font-semibold text-neutral-900">{o.orderNumber}</p>
                <p className="text-xs uppercase text-neutral-400">
                  {o.paymentMethod}
                </p>
              </td>
              <td className="px-4 py-3">
                <p className="font-medium">{o.customerName}</p>
                <p className="text-xs text-neutral-500">{o.customerPhone}</p>
              </td>
              <td className="px-4 py-3 text-xs text-neutral-600">{o.zoneName}</td>
              <td className="px-4 py-3">{o.itemsCount}</td>
              <td className="px-4 py-3 font-semibold">{formatMoney(o.total)}</td>
              <td className="px-4 py-3">
                <select
                  value={o.status}
                  onChange={(e) => updateStatus(o.id, e.target.value)}
                  className="rounded-lg border border-neutral-300 bg-white px-2.5 py-1 text-xs font-semibold"
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
