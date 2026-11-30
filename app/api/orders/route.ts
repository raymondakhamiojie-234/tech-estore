import { NextResponse } from "next/server";
import { createPendingOrder } from "@/lib/order-service";
import { buildWhatsAppOrderUrl } from "@/lib/whatsapp";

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

    if (!customerName || !customerPhone || !address) {
      return NextResponse.json(
        { error: "Name, phone, and delivery address are required." },
        { status: 400 }
      );
    }

    const order = await createPendingOrder({
      customerName,
      customerPhone,
      customerEmail: customerEmail || "whatsapp-order@store.local",
      address,
      zoneId,
      discountCode,
      paymentMethod: "whatsapp",
      items,
    });

    const whatsappUrl = buildWhatsAppOrderUrl({
      orderNumber: order.orderNumber,
      customerName: order.customerName,
      phone: order.customerPhone,
      address: order.address,
      zoneName: order.zoneName,
      items: order.items.map((i) => ({
        name: i.productName,
        variant: i.selectedVariant,
        qty: i.qty,
        priceKobo: i.priceAtPurchase,
      })),
      subtotalKobo: order.subtotal,
      deliveryFeeKobo: order.deliveryFee,
      discountKobo: order.discountAmount,
      totalKobo: order.total,
      paid: false,
    });

    return NextResponse.json({
      orderId: order.id,
      orderNumber: order.orderNumber,
      whatsappUrl,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to create order.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
