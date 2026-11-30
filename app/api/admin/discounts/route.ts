import { NextResponse } from "next/server";
import { DiscountType } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { canUse } from "@/lib/tier";
import { toKobo } from "@/lib/money";

export async function POST(req: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!canUse("discounts")) {
    return NextResponse.json(
      { error: "Discounts require Pro tier." },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const code = String(body.code || "").trim().toUpperCase();
    const type = body.type === "FIXED" ? DiscountType.FIXED : DiscountType.PERCENT;
    const rawValue = Number(body.value);
    const maxUses = body.maxUses ? Number(body.maxUses) : null;
    const expiresAt = body.expiresAt ? new Date(body.expiresAt) : null;

    if (!code || !rawValue || rawValue <= 0) {
      return NextResponse.json(
        { error: "Valid code and value are required." },
        { status: 400 }
      );
    }

    const value = type === DiscountType.FIXED ? toKobo(rawValue) : Math.min(100, Math.round(rawValue));

    const discount = await prisma.discount.create({
      data: { code, type, value, maxUses, expiresAt, active: true },
    });
    return NextResponse.json({ discount }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to create discount.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
