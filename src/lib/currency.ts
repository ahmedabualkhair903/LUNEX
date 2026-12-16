
import type { CurrencyCode } from "@/types/locale";

// سعر تجريبي ثابت قابل للتعديل، وليس سعر صرف مباشر.
export const USD_TO_EGP_RATE = 50;

export function convertCurrency(
  amount: number,
  from: CurrencyCode,
  to: CurrencyCode
): number {
  if (from === to) return amount;

  if (from === "USD" && to === "EGP") {
    return amount * USD_TO_EGP_RATE;
  }

  if (from === "EGP" && to === "USD") {
    return amount / USD_TO_EGP_RATE;
  }

  return amount;
}

export function formatCurrency(
  amount: number,
  currency: CurrencyCode,
  locale = "ar-EG"
): string {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(amount);
}
