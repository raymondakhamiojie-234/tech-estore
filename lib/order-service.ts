import crypto from "crypto";
import { OrderStatus, DiscountType } from "@prisma/client";
import { prisma } from "./prisma";
import { canUse } from "./tier";
import { storeConfig } from "@/store.config";
import { sendOrderEmails } from "./email";

export interface CheckoutItemInput {
  productId: string;
  qty: number;
  selectedVariant?: string | null;
}

export interface CreateOrderInput {
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  address: string;
  zoneId?: string | null;
  discountCode?: string | null;
  paymentMethod: "paystack" | "whatsapp";
  items: CheckoutItemInput[];
}

function generateOrderNumber(): string {
  const random = crypto.randomInt(100000, 999999);
  return `${storeConfig.shortName.slice(0, 3).toUpperCase()}-${random}`;
}

export async function createPendingOrder(input: CreateOrderInput) {
  if (!input.items || input.items.length === 0) {
    throw new Error("Your cart is empty.");
  }

  const productIds = [...new Set(input.items.map((i) => i.productId))];
  const products = await prisma.product.findMany({
    where: { id: { in: productIds }, active: true },
  });
  const productMap = new Map(products.map((p) => [p.id, p]));

  let subtotal = 0;
  const orderItemsData: {
    productId: string;
    productName: string;
    selectedVariant: string | null;
    qty: number;
    priceAtPurchase: number;
  }[] = [];

  for (const item of input.items) {
    const qty = Math.floor(item.qty);
    if (qty <= 0) throw new Error("Invalid item quantity.");

    const product = productMap.get(item.productId);
    if (!product) {
      throw new Error("One or more products are no longer available.");
    }

    if (canUse("stockTracking") && product.stock < qty) {
      throw new Error(`Insufficient stock for "${product.name}".`);
    }

    subtotal += product.price * qty;
    orderItemsData.push({
      productId: product.id,
      productName: product.name,
      selectedVariant: item.selectedVariant || null,
      qty,
      priceAtPurchase: product.price,
    });
  }

  // Delivery zone (Growth+) or flat fee (Starter)
  let deliveryFee = storeConfig.delivery.starterFlatFeeKobo;
  let zoneName = `Standard Delivery (${storeConfig.delivery.starterEtaText})`;
  let resolvedZoneId: string | null = null;

  if (canUse("deliveryZones")) {
    if (!input.zoneId) {
      throw new Error("Please select a delivery zone.");
    }
    const zone = await prisma.deliveryZone.findFirst({
      where: { id: input.zoneId, active: true },
    });
    if (!zone) {
      throw new Error("Selected delivery zone is invalid.");
    }
    deliveryFee = zone.fee;
    zoneName = `${zone.name} (${zone.eta})`;
    resolvedZoneId = zone.id;
  }

  // Discount (Pro)
  let discountAmount = 0;
  let appliedCode: string | null = null;

  if (input.discountCode && input.discountCode.trim()) {
    if (!canUse("discounts")) {
      throw new Error("Discount codes are not enabled for this store.");
    }
    const code = input.discountCode.trim().toUpperCase();
    const discount = await prisma.discount.findUnique({ where: { code } });

    if (!discount || !discount.active) {
      throw new Error("Invalid discount code.");
    }
    if (discount.expiresAt && discount.expiresAt < new Date()) {
      throw new Error("This discount code has expired.");
    }
    if (discount.maxUses !== null && discount.usedCount >= discount.maxUses) {
      throw new Error("This discount code has reached its usage limit.");
    }

    if (discount.type === DiscountType.PERCENT) {
      discountAmount = Math.round((subtotal * discount.value) / 100);
    } else {
      discountAmount = Math.min(discount.value, subtotal);
    }
    appliedCode = discount.code;
  }

  const total = Math.max(0, subtotal + deliveryFee - discountAmount);
  const paystackRef =
    input.paymentMethod === "paystack"
      ? `WNX_${crypto.randomBytes(8).toString("hex").toUpperCase()}`
      : null;

  const order = await prisma.order.create({
    data: {
      orderNumber: generateOrderNumber(),
      customerName: input.customerName.trim(),
      customerPhone: input.customerPhone.trim(),
      customerEmail: input.customerEmail.trim().toLowerCase(),
      address: input.address.trim(),
      zoneId: resolvedZoneId,
      zoneName,
      subtotal,
      deliveryFee,
      discountCode: appliedCode,
      discountAmount,
      total,
      status: OrderStatus.PENDING,
      paymentMethod: input.paymentMethod,
      paystackRef,
      items: {
        create: orderItemsData,
      },
    },
    include: { items: true },
  });

  return order;
}

export async function confirmOrderPaid(
  paystackRef: string,
  paidAmountKobo: number
) {
  const result = await prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { paystackRef },
      include: { items: true },
    });

    if (!order) return { status: "not_found" as const, order: null };
    if (order.status !== OrderStatus.PENDING) {
      return { status: "already_processed" as const, order };
    }
    if (paidAmountKobo < order.total) {
      return { status: "amount_mismatch" as const, order };
    }

    // Atomic conditional update so concurrent webhook + redirect cannot double-process
    const updated = await tx.order.updateMany({
      where: { id: order.id, status: OrderStatus.PENDING },
      data: {
        status: OrderStatus.PAID,
        paidAt: new Date(),
      },
    });

    if (updated.count === 0) {
      return { status: "already_processed" as const, order };
    }

    if (canUse("stockTracking")) {
      for (const item of order.items) {
        await tx.product.updateMany({
          where: { id: item.productId, stock: { gte: item.qty } },
          data: { stock: { decrement: item.qty } },
        });
      }
    }

    if (order.discountCode && canUse("discounts")) {
      await tx.discount.updateMany({
        where: { code: order.discountCode },
        data: { usedCount: { increment: 1 } },
      });
    }

    const freshOrder = await tx.order.findUnique({
      where: { id: order.id },
      include: { items: true },
    });

    return { status: "paid" as const, order: freshOrder };
  });

  if (result.status === "paid" && result.order) {
    await sendOrderEmails(result.order);
  }

  return result;
}
