import { NextResponse } from "next/server";
import { DiscountType } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { canUse } from "@/lib/tier";

export async function POST(req: Request) {
  if (!canUse("discounts")) {
    return NextResponse.json(
      { error: "Discounts are not enabled on this tier." },
      { status: 403 }
    );
  }

  try {
    const { code, subtotalKobo } = (await req.json()) as {
      code?: string;
      subtotalKobo?: number;
    };

    if (!code || typeof subtotalKobo !== "number") {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }

    const discount = await prisma.discount.findUnique({
      where: { code: code.trim().toUpperCase() },
    });

    if (!discount || !discount.active) {
      return NextResponse.json({ error: "Invalid discount code." }, { status: 404 });
    }
    if (discount.expiresAt && discount.expiresAt < new Date()) {
      return NextResponse.json(
        { error: "This discount code has expired." },
        { status: 400 }
      );
    }
    if (discount.maxUses !== null && discount.usedCount >= discount.maxUses) {
      return NextResponse.json(
        { error: "This discount code has reached its usage limit." },
        { status: 400 }
      );
    }

    const discountKobo =
      discount.type === DiscountType.PERCENT
        ? Math.round((subtotalKobo * discount.value) / 100)
        : Math.min(discount.value, subtotalKobo);

    return NextResponse.json({
      code: discount.code,
      discountKobo,
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to validate discount code." },
      { status: 500 }
    );
  }
}
