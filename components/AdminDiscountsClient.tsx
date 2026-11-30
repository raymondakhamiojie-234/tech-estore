"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { formatMoney } from "@/lib/money";

interface DiscountRow {
  id: string;
  code: string;
  type: "PERCENT" | "FIXED";
  value: number;
  usedCount: number;
  maxUses: number | null;
}

export function AdminDiscountsClient({
  discounts,
}: {
  discounts: DiscountRow[];
}) {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [type, setType] = useState<"PERCENT" | "FIXED">("PERCENT");
  const [value, setValue] = useState("");
  const [maxUses, setMaxUses] = useState("");
  const [error, setError] = useState<string | null>(null);

  const createDiscount = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = await fetch("/api/admin/discounts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code,
        type,
        value: Number(value),
        maxUses: maxUses ? Number(maxUses) : null,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Failed to create discount");
      return;
    }
    setCode("");
    setValue("");
    setMaxUses("");
    router.refresh();
  };

  const deleteDiscount = async (id: string) => {
    await fetch(`/api/admin/discounts/${id}`, { method: "DELETE" });
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={createDiscount}
        className="rounded-2xl border border-neutral-200 bg-white p-5 space-y-4"
      >
        <h2 className="text-base font-bold text-neutral-900">
          Create Discount Code
        </h2>
        {error && <p className="text-xs text-red-600">{error}</p>}
        <div className="grid gap-3 sm:grid-cols-4">
          <input
            type="text"
            required
            placeholder="Code (e.g. SAVE10)"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="rounded-xl border border-neutral-300 px-3 py-2 text-sm uppercase"
          />
          <select
            value={type}
            onChange={(e) => setType(e.target.value as "PERCENT" | "FIXED")}
            className="rounded-xl border border-neutral-300 bg-white px-3 py-2 text-sm"
          >
            <option value="PERCENT">% Off</option>
            <option value="FIXED">₦ Off</option>
          </select>
          <input
            type="number"
            required
            min="1"
            placeholder={type === "PERCENT" ? "Percent (e.g. 10)" : "Amount (₦)"}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="rounded-xl border border-neutral-300 px-3 py-2 text-sm"
          />
          <input
            type="number"
            min="1"
            placeholder="Max uses (optional)"
            value={maxUses}
            onChange={(e) => setMaxUses(e.target.value)}
            className="rounded-xl border border-neutral-300 px-3 py-2 text-sm"
          />
        </div>
        <button
          type="submit"
          className="rounded-xl bg-neutral-900 px-5 py-2 text-sm font-semibold text-white"
        >
          Create Code
        </button>
      </form>

      <div className="overflow-x-auto rounded-2xl border border-neutral-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-neutral-200 bg-neutral-50 text-xs uppercase text-neutral-500">
            <tr>
              <th className="px-4 py-3">Code</th>
              <th className="px-4 py-3">Discount</th>
              <th className="px-4 py-3">Uses</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {discounts.map((d) => (
              <tr key={d.id}>
                <td className="px-4 py-3 font-mono font-semibold">{d.code}</td>
                <td className="px-4 py-3">
                  {d.type === "PERCENT" ? `${d.value}%` : formatMoney(d.value)}
                </td>
                <td className="px-4 py-3">
                  {d.usedCount}
                  {d.maxUses !== null ? ` / ${d.maxUses}` : ""}
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => deleteDiscount(d.id)}
                    className="text-xs font-medium text-red-600 hover:underline"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
