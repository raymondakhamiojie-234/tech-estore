import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyTransaction } from "@/lib/paystack";
import { confirmOrderPaid } from "@/lib/order-service";

export async function POST(req: Request) {
  try {
    const { orderId } = (await req.json()) as { orderId?: string };
    if (!orderId) {
      return NextResponse.json({ error: "orderId is required" }, { status: 400 });
    }

    const order = await prisma.order.findUnique({ where: { id: orderId } });
    if (!order || !order.paystackRef) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    if (order.status !== "PENDING") {
      return NextResponse.json({ status: order.status });
    }

    const tx = await verifyTransaction(order.paystackRef);
    if (tx.status === "success" && tx.currency === "NGN") {
      const res = await confirmOrderPaid(tx.reference, tx.amount);
      return NextResponse.json({ status: res.order?.status || order.status });
    }

    return NextResponse.json({ status: order.status });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Verification failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
