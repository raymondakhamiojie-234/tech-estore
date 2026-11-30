import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { canUse } from "@/lib/tier";
import { AdminZonesClient } from "@/components/AdminZonesClient";

export const dynamic = "force-dynamic";

export default async function AdminZonesPage() {
  if (!canUse("deliveryZones")) {
    redirect("/admin");
  }

  const zones = await prisma.deliveryZone.findMany({
    orderBy: { fee: "asc" },
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-neutral-900">Delivery Zones</h1>
      <AdminZonesClient zones={zones} />
    </div>
  );
}
