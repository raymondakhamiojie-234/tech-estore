"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { formatMoney } from "@/lib/money";

interface Zone {
  id: string;
  name: string;
  fee: number;
  eta: string;
}

export function AdminZonesClient({ zones }: { zones: Zone[] }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [feeNaira, setFeeNaira] = useState("");
  const [eta, setEta] = useState("");
  const [error, setError] = useState<string | null>(null);

  const createZone = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = await fetch("/api/admin/zones", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, feeNaira: Number(feeNaira), eta }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Failed to add zone");
      return;
    }
    setName("");
    setFeeNaira("");
    setEta("");
    router.refresh();
  };

  const deleteZone = async (id: string) => {
    await fetch(`/api/admin/zones/${id}`, { method: "DELETE" });
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={createZone}
        className="rounded-2xl border border-neutral-200 bg-white p-5 space-y-4"
      >
        <h2 className="text-base font-bold text-neutral-900">
          Add Delivery Zone
        </h2>
        {error && <p className="text-xs text-red-600">{error}</p>}
        <div className="grid gap-3 sm:grid-cols-3">
          <input
            type="text"
            required
            placeholder="Zone name (e.g. Lagos Island)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="rounded-xl border border-neutral-300 px-3 py-2 text-sm"
          />
          <input
            type="number"
            required
            min="0"
            placeholder="Fee (₦)"
            value={feeNaira}
            onChange={(e) => setFeeNaira(e.target.value)}
            className="rounded-xl border border-neutral-300 px-3 py-2 text-sm"
          />
          <input
            type="text"
            required
            placeholder="ETA (e.g. 1–2 business days)"
            value={eta}
            onChange={(e) => setEta(e.target.value)}
            className="rounded-xl border border-neutral-300 px-3 py-2 text-sm"
          />
        </div>
        <button
          type="submit"
          className="rounded-xl bg-neutral-900 px-5 py-2 text-sm font-semibold text-white"
        >
          Add Zone
        </button>
      </form>

      <div className="overflow-x-auto rounded-2xl border border-neutral-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-neutral-200 bg-neutral-50 text-xs uppercase text-neutral-500">
            <tr>
              <th className="px-4 py-3">Zone</th>
              <th className="px-4 py-3">Fee</th>
              <th className="px-4 py-3">ETA</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {zones.map((z) => (
              <tr key={z.id}>
                <td className="px-4 py-3 font-medium">{z.name}</td>
                <td className="px-4 py-3 font-semibold">{formatMoney(z.fee)}</td>
                <td className="px-4 py-3 text-neutral-600">{z.eta}</td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => deleteZone(z.id)}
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
