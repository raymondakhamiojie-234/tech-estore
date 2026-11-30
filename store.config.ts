export type StoreTier = "starter" | "growth" | "pro";

export interface StoreConfig {
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  logoText: string;
  logoUrl?: string;
  tier: StoreTier;
  currency: {
    code: "NGN";
    symbol: "₦";
  };
  colors: {
    primary: string;
    primaryForeground: string;
    accent: string;
    background: string;
  };
  contact: {
    whatsappNumber: string; // International format without '+' e.g. 2348012345678
    email: string;
    instagram?: string;
    address: string;
  };
  delivery: {
    /** Used when tier is "starter" (no delivery zones) */
    starterFlatFeeKobo: number;
    starterEtaText: string;
  };
}

export const storeConfig: StoreConfig = {
  name: "TECHHAVEN",
  shortName: "TECHHAVEN",
  tagline: "SMARTER TECH. BETTER LIFE.",
  description:
    "Your ultimate destination for high-performance Desktop PCs, Laptops, and Studio Accessories.",
  logoText: "TECHHAVEN",
  tier: "pro", // "starter" | "growth" | "pro"
  currency: {
    code: "NGN",
    symbol: "₦",
  },
  colors: {
    primary: "#ff6b1a",
    primaryForeground: "#FFFFFF",
    accent: "#ff6b1a",
    background: "#0b0c0e",
  },
  contact: {
    whatsappNumber: "2348012345678",
    email: "orders@techhaven.ng",
    instagram: "@techhaven.ng",
    address: "Victoria Island, Lagos, Nigeria",
  },
  delivery: {
    starterFlatFeeKobo: 500000, // ₦5,000 flat fee on Starter tier
    starterEtaText: "1–3 business days",
  },
};
