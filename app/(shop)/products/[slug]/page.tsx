import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { canUse } from "@/lib/tier";
import { buildWhatsAppInquiryUrl } from "@/lib/whatsapp";
import { ProductDetailClient } from "@/components/ProductDetailClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await prisma.product.findUnique({ where: { slug } });
  if (!product) return { title: "Product Not Found" };
  return {
    title: product.name,
    description: product.description.slice(0, 155),
    openGraph: {
      title: product.name,
      description: product.description.slice(0, 155),
      images: product.images[0] ? [product.images[0]] : [],
    },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await prisma.product.findUnique({
    where: { slug },
    include: { category: true },
  });

  if (!product || !product.active) notFound();

  const variants = Array.isArray(product.variants)
    ? (product.variants as { name: string; options: string[] }[])
    : null;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <ProductDetailClient
        product={{
          id: product.id,
          slug: product.slug,
          name: product.name,
          price: product.price,
          images: product.images,
          description: product.description,
          stock: product.stock,
          categoryName: product.category.name,
          variants,
        }}
        showStock={canUse("stockTracking")}
        whatsappInquiryUrl={buildWhatsAppInquiryUrl(product.name)}
      />
    </div>
  );
}
