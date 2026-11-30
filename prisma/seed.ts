import { PrismaClient, DiscountType } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const adminEmail = process.env.SEED_ADMIN_EMAIL || "admin@store.com";
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || "ChangeMe123!";
  const passwordHash = await bcrypt.hash(adminPassword, 12);

  await prisma.adminUser.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      name: "Store Owner",
      passwordHash,
    },
  });

  // Clean previous non-hardware demo records if any
  await prisma.orderItem.deleteMany({});
  await prisma.order.deleteMany({});
  await prisma.product.deleteMany({});
  await prisma.category.deleteMany({});

  const [desktops, laptops, accessories] = await Promise.all([
    prisma.category.create({
      data: { name: "Desktop PCs", slug: "desktop-pcs" },
    }),
    prisma.category.create({
      data: { name: "Laptops", slug: "laptops" },
    }),
    prisma.category.create({
      data: { name: "PC & Laptop Accessories", slug: "accessories" },
    }),
  ]);

  const hardwareProducts = [
    {
      name: "RTX 4070 Ti Creator Tower",
      slug: "rtx-4070-ti-creator-tower",
      price: 185000000, // ₦1,850,000
      images: [
        "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?auto=format&fit=crop&w=1000&q=80",
      ],
      description:
        "INTEL CORE I7-14700K · 32GB DDR5 · 1TB NVME GEN4 · BRUSHED ALUMINUM CHASSIS",
      variants: [
        { name: "Config", options: ["32GB / 1TB", "64GB / 2TB"] },
      ],
      stock: 6,
      categoryId: desktops.id,
    },
    {
      name: "Ryzen 7 Compact SFF Rig",
      slug: "ryzen-7-compact-sff-rig",
      price: 125000000, // ₦1,250,000
      images: [
        "https://images.unsplash.com/photo-1593640408182-31c70c8268f5?auto=format&fit=crop&w=1000&q=80",
      ],
      description:
        "AMD RYZEN 7 7800X3D · RTX 4060 TI 16GB · 32GB DDR5 · 11L MINI-ITX ENCLOSURE",
      variants: [
        { name: "Finish", options: ["MATTE BLACK", "RAW SILVER"] },
      ],
      stock: 9,
      categoryId: desktops.id,
    },
    {
      name: 'MacBook Pro 14" M3 Pro',
      slug: "macbook-pro-14-m3-pro",
      price: 265000000, // ₦2,650,000
      images: [
        "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=1000&q=80",
      ],
      description:
        "APPLE M3 PRO 11-CORE · 18GB UNIFIED MEMORY · 120HZ LIQUID RETINA XDR",
      variants: [
        { name: "Storage", options: ["512GB SSD", "1TB SSD"] },
        { name: "Finish", options: ["SPACE BLACK", "SILVER"] },
      ],
      stock: 5,
      categoryId: laptops.id,
    },
    {
      name: "ThinkPad X1 Carbon Gen 11",
      slug: "thinkpad-x1-carbon-gen-11",
      price: 148000000, // ₦1,480,000
      images: [
        "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=1000&q=80",
      ],
      description:
        "INTEL CORE I7-1365U · 16GB LPDDR5 · 1.12KG CARBON FIBER · 14\" ANTI-GLARE",
      variants: [
        { name: "Storage", options: ["512GB NVME", "1TB NVME"] },
      ],
      stock: 11,
      categoryId: laptops.id,
    },
    {
      name: "ROG Zephyrus G14 OLED",
      slug: "rog-zephyrus-g14-oled",
      price: 195000000, // ₦1,950,000
      images: [
        "https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&w=1000&q=80",
      ],
      description:
        "RYZEN 9 8945HS · RTX 4060 · 3K 120HZ OLED · CNC MILLED ALUMINUM",
      variants: [
        { name: "Finish", options: ["ECLIPSE GRAY", "PLATINUM WHITE"] },
      ],
      stock: 7,
      categoryId: laptops.id,
    },
    {
      name: "Keychron Q1 Pro Mechanical",
      slug: "keychron-q1-pro-mechanical",
      price: 24500000, // ₦245,000
      images: [
        "https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=1000&q=80",
      ],
      description:
        "75% CNC ALUMINUM · QMK/VIA WIRELESS · HOT-SWAPPABLE GATERON SWITCHES",
      variants: [
        { name: "Switch", options: ["RED LINEAR", "BROWN TACTILE"] },
      ],
      stock: 22,
      categoryId: accessories.id,
    },
    {
      name: "Logitech MX Master 3S",
      slug: "logitech-mx-master-3s",
      price: 14500000, // ₦145,000
      images: [
        "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=1000&q=80",
      ],
      description:
        "8000 DPI DARKFIELD SENSOR · QUIET CLICKS · MAGSPEED ELECTROMAGNETIC WHEEL",
      variants: [
        { name: "Color", options: ["GRAPHITE", "PALE GRAY"] },
      ],
      stock: 30,
      categoryId: accessories.id,
    },
    {
      name: "Thunderbolt 4 14-in-1 Dock",
      slug: "thunderbolt-4-14-in-1-dock",
      price: 21000000, // ₦210,000
      images: [
        "https://images.unsplash.com/photo-1625842268584-8f3296236761?auto=format&fit=crop&w=1000&q=80",
      ],
      description:
        "96W HOST CHARGING · DUAL 4K 60HZ · 2.5G ETHERNET · SD 4.0 UHS-II",
      variants: null,
      stock: 18,
      categoryId: accessories.id,
    },
  ];

  for (const p of hardwareProducts) {
    await prisma.product.create({
      data: {
        ...p,
        variants: p.variants ?? undefined,
      },
    });
  }

  const zones = [
    { name: "Lagos Island (Lekki, VI, Ikoyi)", fee: 450000, eta: "Same day / Next day" },
    { name: "Lagos Mainland & Ikeja", fee: 550000, eta: "1–2 business days" },
    { name: "Abuja & Nationwide Insured Courier", fee: 1200000, eta: "2–4 business days" },
  ];

  for (const z of zones) {
    await prisma.deliveryZone.upsert({
      where: { name: z.name },
      update: {},
      create: z,
    });
  }

  await prisma.discount.upsert({
    where: { code: "WELCOME10" },
    update: {},
    create: {
      code: "WELCOME10",
      type: DiscountType.PERCENT,
      value: 10,
      active: true,
    },
  });

  console.log("Hardware store seed completed successfully.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
