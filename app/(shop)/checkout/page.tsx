import { prisma } from "@/lib/prisma";
import { canUse } from "@/lib/tier";
import { storeConfig } from "@/store.config";
import { CheckoutClient } from "@/components/CheckoutClient";

export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const hasDeliveryZones = canUse("deliveryZones");
  const zones = hasDeliveryZones
    ? await prisma.deliveryZone.findMany({
        where: { active: true },
        orderBy: { fee: "asc" },
      })
    : [];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="mb-6 font-display text-2xl font-bold uppercase tracking-tight text-white">
        Checkout
      </h1>
      <CheckoutClient
        zones={zones}
        hasDeliveryZones={hasDeliveryZones}
        hasDiscounts={canUse("discounts")}
        starterFlatFeeKobo={storeConfig.delivery.starterFlatFeeKobo}
        starterEtaText={storeConfig.delivery.starterEtaText}
      />
    </div>
  );
}
