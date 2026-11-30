import { storeConfig, type StoreTier } from "@/store.config";

export type TierFeature =
  | "adminOrders"
  | "deliveryZones"
  | "emailReceipts"
  | "stockTracking"
  | "discounts"
  | "reports";

interface TierConfig {
  label: string;
  maxProducts: number | null; // null = unlimited
  features: Record<TierFeature, boolean>;
}

export const TIER_MAP: Record<StoreTier, TierConfig> = {
  starter: {
    label: "Starter",
    maxProducts: 20,
    features: {
      adminOrders: false,
      deliveryZones: false,
      emailReceipts: false,
      stockTracking: false,
      discounts: false,
      reports: false,
    },
  },
  growth: {
    label: "Growth",
    maxProducts: 100,
    features: {
      adminOrders: true,
      deliveryZones: true,
      emailReceipts: true,
      stockTracking: false,
      discounts: false,
      reports: false,
    },
  },
  pro: {
    label: "Pro",
    maxProducts: null,
    features: {
      adminOrders: true,
      deliveryZones: true,
      emailReceipts: true,
      stockTracking: true,
      discounts: true,
      reports: true,
    },
  },
};

export function getTierConfig(tier: StoreTier = storeConfig.tier): TierConfig {
  return TIER_MAP[tier];
}

export function canUse(feature: TierFeature): boolean {
  return TIER_MAP[storeConfig.tier].features[feature];
}

export function getMaxProducts(): number | null {
  return TIER_MAP[storeConfig.tier].maxProducts;
}

export function assertTier(feature: TierFeature): void {
  if (!canUse(feature)) {
    throw new Error(
      `Feature "${feature}" is not enabled on the ${storeConfig.tier} tier.`
    );
  }
}
