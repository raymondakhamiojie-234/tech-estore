import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { getMaxProducts } from "@/lib/tier";
import { toKobo } from "@/lib/money";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const products = await prisma.product.findMany({
    include: { category: true },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ products });
}

export async function POST(req: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const maxProducts = getMaxProducts();
  if (maxProducts !== null) {
    const count = await prisma.product.count();
    if (count >= maxProducts) {
      return NextResponse.json(
        {
          error: `Product limit (${maxProducts}) reached for your current plan. Upgrade to add more.`,
        },
        { status: 403 }
      );
    }
  }

  try {
    const body = await req.json();
    const name = String(body.name || "").trim();
    const slug =
      String(body.slug || "")
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, "-") ||
      name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
    const priceNaira = Number(body.priceNaira);
    const description = String(body.description || "").trim();
    const categoryId = String(body.categoryId || "");
    const stock = Math.max(0, Math.floor(Number(body.stock || 0)));
    const images = Array.isArray(body.images)
      ? body.images.map(String).filter(Boolean)
      : typeof body.imageUrl === "string" && body.imageUrl.trim()
      ? [body.imageUrl.trim()]
      : [];

    if (!name || !slug || !priceNaira || priceNaira <= 0 || !categoryId) {
      return NextResponse.json(
        { error: "Name, valid price, and category are required." },
        { status: 400 }
      );
    }

    const product = await prisma.product.create({
      data: {
        name,
        slug,
        price: toKobo(priceNaira),
        description,
        categoryId,
        stock,
        images,
        active: body.active !== false,
      },
    });

    return NextResponse.json({ product }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to create product.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
