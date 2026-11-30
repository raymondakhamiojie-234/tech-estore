import { NextResponse } from "next/server";
import { OrderStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { canUse } from "@/lib/tier";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!canUse("adminOrders")) {
    return NextResponse.json(
      { error: "Order management requires Growth tier or higher." },
      { status: 403 }
    );
  }

  const { id } = await context.params;
  try {
    const { status } = (await req.json()) as { status?: OrderStatus };
    if (!status || !Object.values(OrderStatus).includes(status)) {
      return NextResponse.json({ error: "Invalid order status." }, { status: 400 });
    }

    const order = await prisma.order.update({
      where: { id },
      data: {
        status,
        paidAt: status === OrderStatus.PAID ? new Date() : undefined,
      },
    });
    return NextResponse.json({ order });
  } catch {
    return NextResponse.json({ error: "Failed to update order." }, { status: 400 });
  }
}
