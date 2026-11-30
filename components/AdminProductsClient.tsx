"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { formatMoney } from "@/lib/money";

interface ProductRow {
  id: string;
  name: string;
  slug: string;
  price: number;
  stock: number;
  active: boolean;
  category: { id: string; name: string };
}

interface CategoryOption {
  id: string;
  name: string;
}

export function AdminProductsClient({
  products,
  categories,
  maxProducts,
  showStock,
}: {
  products: ProductRow[];
  categories: CategoryOption[];
  maxProducts: number | null;
  showStock: boolean;
}) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [priceNaira, setPriceNaira] = useState("");
  const [categoryId, setCategoryId] = useState(categories[0]?.id || "");
  const [stock, setStock] = useState("10");
  const [imageUrl, setImageUrl] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const atLimit = maxProducts !== null && products.length >= maxProducts;

  const createProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const res = await fetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          priceNaira: Number(priceNaira),
          categoryId,
          stock: Number(stock),
          imageUrl,
          description,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to add product");
        setSaving(false);
        return;
      }
      setName("");
      setPriceNaira("");
      setImageUrl("");
      setDescription("");
      setSaving(false);
      router.refresh();
    } catch {
      setError("Network error");
      setSaving(false);
    }
  };

  const toggleActive = async (id: string, active: boolean) => {
    await fetch(`/api/admin/products/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !active }),
    });
    router.refresh();
  };

  const deleteProduct = async (id: string) => {
    const res = await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
    if (!res.ok) {
      const data = await res.json();
      alert(data.error || "Failed to delete");
      return;
    }
    router.refresh();
  };

  return (
    <div className="space-y-8">
      <form
        onSubmit={createProduct}
        className="rounded-2xl border border-neutral-200 bg-white p-5 space-y-4"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-neutral-900">Add Product</h2>
          {maxProducts !== null && (
            <span className="text-xs text-neutral-500">
              {products.length} / {maxProducts} used
            </span>
          )}
        </div>

        {error && (
          <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
            {error}
          </p>
        )}

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <input
            type="text"
            required
            placeholder="Product name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="rounded-xl border border-neutral-300 px-3 py-2 text-sm"
          />
          <input
            type="number"
            required
            min="1"
            placeholder="Price (₦)"
            value={priceNaira}
            onChange={(e) => setPriceNaira(e.target.value)}
            className="rounded-xl border border-neutral-300 px-3 py-2 text-sm"
          />
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="rounded-xl border border-neutral-300 bg-white px-3 py-2 text-sm"
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          {showStock && (
            <input
              type="number"
              min="0"
              placeholder="Stock qty"
              value={stock}
              onChange={(e) => setStock(e.target.value)}
              className="rounded-xl border border-neutral-300 px-3 py-2 text-sm"
            />
          )}
        </div>

        <input
          type="url"
          placeholder="Image URL (Cloudinary / Supabase)"
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
          className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
        />

        <textarea
          rows={2}
          placeholder="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
        />

        <button
          type="submit"
          disabled={saving || atLimit}
          className="rounded-xl bg-neutral-900 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
        >
          {atLimit
            ? "Plan Product Limit Reached"
            : saving
            ? "Saving..."
            : "Create Product"}
        </button>
      </form>

      <div className="overflow-x-auto rounded-2xl border border-neutral-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-neutral-200 bg-neutral-50 text-xs uppercase text-neutral-500">
            <tr>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Price</th>
              {showStock && <th className="px-4 py-3">Stock</th>}
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {products.map((p) => (
              <tr key={p.id}>
                <td className="px-4 py-3 font-medium text-neutral-900">
                  {p.name}
                </td>
                <td className="px-4 py-3 text-neutral-600">{p.category.name}</td>
                <td className="px-4 py-3 font-semibold">{formatMoney(p.price)}</td>
                {showStock && <td className="px-4 py-3">{p.stock}</td>}
                <td className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => toggleActive(p.id, p.active)}
                    className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      p.active
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-neutral-100 text-neutral-500"
                    }`}
                  >
                    {p.active ? "Active" : "Hidden"}
                  </button>
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => deleteProduct(p.id)}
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
