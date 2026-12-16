
"use client";

import { useAppSelector } from "@/store/hooks";

import { selectCurrency } from "@/features/settings/settingsSlice";
import { selectLanguage } from "@/features/settings/settingsSlice";

import { convertCurrency, formatCurrency } from "@/lib/currency";

import type { CurrencyCode } from "@/types/locale";

const locales = {
  ar: "ar-EG",
  en: "en-US",
  fr: "fr-FR",
  es: "es-ES",
  de: "de-DE",
  tr: "tr-TR",
  zh: "zh-CN",
  ja: "ja-JP",
  pt: "pt-PT",
};

export function usePriceFormatter() {
  const currency = useAppSelector(selectCurrency);
  const language = useAppSelector(selectLanguage);

const formatPrice = (
  amount: number,
  sourceCurrency: CurrencyCode = "EGP"
) => {
    const convertedAmount = convertCurrency(
      amount,
      sourceCurrency,
      currency
    );

    return formatCurrency(
      convertedAmount,
      currency,
      locales[language]
    );
  };

  return { formatPrice, currency };
}
