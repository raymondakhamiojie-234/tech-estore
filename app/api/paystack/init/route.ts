import { NextResponse } from "next/server";
import { createPendingOrder } from "@/lib/order-service";
import { initializeTransaction } from "@/lib/paystack";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      customerName,
      customerPhone,
      customerEmail,
      address,
      zoneId,
      discountCode,
      items,
    } = body;

    if (!customerName || !customerPhone || !customerEmail || !address) {
      return NextResponse.json(
        { error: "Please fill in all required customer details." },
        { status: 400 }
      );
    }

    const order = await createPendingOrder({
      customerName,
      customerPhone,
      customerEmail,
      address,
      zoneId,
      discountCode,
      paymentMethod: "paystack",
      items,
    });

    const siteUrl =
      process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

    const paystack = await initializeTransaction({
      email: order.customerEmail,
      amountKobo: order.total,
      reference: order.paystackRef!,
      callbackUrl: `${siteUrl}/order/${order.id}`,
      metadata: {
        orderId: order.id,
        orderNumber: order.orderNumber,
      },
    });

    return NextResponse.json({
      orderId: order.id,
      orderNumber: order.orderNumber,
      authorizationUrl: paystack.authorization_url,
      reference: paystack.reference,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to initialize payment.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
