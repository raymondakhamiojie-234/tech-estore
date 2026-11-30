import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { canUse } from "@/lib/tier";
import { AdminDiscountsClient } from "@/components/AdminDiscountsClient";

export const dynamic = "force-dynamic";

export default async function AdminDiscountsPage() {
  if (!canUse("discounts")) {
    redirect("/admin");
  }

  const discounts = await prisma.discount.findMany({
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-neutral-900">Discounts</h1>
      <AdminDiscountsClient discounts={discounts} />
    </div>
  );
}
