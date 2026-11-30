import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { canUse } from "@/lib/tier";
import { toKobo } from "@/lib/money";

export async function POST(req: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!canUse("deliveryZones")) {
    return NextResponse.json(
      { error: "Delivery zones require Growth tier or higher." },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const name = String(body.name || "").trim();
    const feeNaira = Number(body.feeNaira);
    const eta = String(body.eta || "").trim();

    if (!name || Number.isNaN(feeNaira) || feeNaira < 0 || !eta) {
      return NextResponse.json(
        { error: "Name, fee, and ETA are required." },
        { status: 400 }
      );
    }

    const zone = await prisma.deliveryZone.create({
      data: { name, fee: toKobo(feeNaira), eta, active: true },
    });
    return NextResponse.json({ zone }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to create zone.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
