import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { toKobo } from "@/lib/money";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  try {
    const body = await req.json();
    const data: Record<string, unknown> = {};
    if (typeof body.name === "string") data.name = body.name.trim();
    if (typeof body.description === "string")
      data.description = body.description.trim();
    if (typeof body.priceNaira === "number" && body.priceNaira > 0) {
      data.price = toKobo(body.priceNaira);
    }
    if (typeof body.stock === "number") {
      data.stock = Math.max(0, Math.floor(body.stock));
    }
    if (typeof body.active === "boolean") data.active = body.active;
    if (typeof body.categoryId === "string") data.categoryId = body.categoryId;

    const product = await prisma.product.update({
      where: { id },
      data,
    });
    return NextResponse.json({ product });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to update product.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  try {
    await prisma.product.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Cannot delete product with existing orders. Deactivate it instead." },
      { status: 400 }
    );
  }
}
