"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { storeConfig } from "@/store.config";
import { canUse, getTierConfig } from "@/lib/tier";

export function AdminShell({
  userEmail,
  children,
}: {
  userEmail: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const tier = getTierConfig();

  const navItems = [
    { href: "/admin", label: "Dashboard", enabled: true },
    { href: "/admin/products", label: "Products", enabled: true },
    { href: "/admin/orders", label: "Orders", enabled: canUse("adminOrders") },
    {
      href: "/admin/zones",
      label: "Delivery Zones",
      enabled: canUse("deliveryZones"),
    },
    {
      href: "/admin/discounts",
      label: "Discounts",
      enabled: canUse("discounts"),
    },
    { href: "/admin/reports", label: "Reports", enabled: canUse("reports") },
  ];

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-neutral-50 md:flex">
      <aside className="w-full border-b border-neutral-200 bg-white p-5 md:w-64 md:border-b-0 md:border-r md:flex md:flex-col md:justify-between">
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <Link href="/" className="text-lg font-bold text-neutral-900">
                {storeConfig.shortName}
              </Link>
              <span className="ml-2 rounded-full bg-neutral-100 px-2 py-0.5 text-[11px] font-semibold uppercase text-neutral-600">
                {tier.label}
              </span>
            </div>
          </div>

          <nav className="flex flex-wrap gap-1 md:flex-col">
            {navItems.map((item) => {
              const active = pathname === item.href;
              if (!item.enabled) {
                return (
                  <span
                    key={item.href}
                    className="flex items-center justify-between rounded-lg px-3 py-2 text-sm text-neutral-400"
                    title="Upgrade plan to unlock"
                  >
                    <span>{item.label}</span>
                    <span className="text-[10px] uppercase">Locked</span>
                  </span>
                );
              }
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
                    active
                      ? "bg-neutral-900 text-white"
                      : "text-neutral-700 hover:bg-neutral-100"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="mt-6 border-t border-neutral-200 pt-4 text-xs text-neutral-500">
          <p className="truncate">{userEmail}</p>
          <div className="mt-2 flex items-center gap-3">
            <Link href="/" className="underline hover:text-neutral-900">
              View Store
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="text-red-600 underline"
            >
              Sign Out
            </button>
          </div>
        </div>
      </aside>

      <main className="flex-1 p-5 md:p-8">{children}</main>
    </div>
  );
}
