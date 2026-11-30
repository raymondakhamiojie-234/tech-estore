import { storeConfig } from "@/store.config";

export function formatMoney(kobo: number): string {
  const naira = kobo / 100;
  return `${storeConfig.currency.symbol}${naira.toLocaleString("en-NG", {
    minimumFractionDigits: naira % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

export function toKobo(naira: number): number {
  return Math.round(naira * 100);
}
