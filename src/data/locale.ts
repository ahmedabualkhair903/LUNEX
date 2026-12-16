
import type { LanguageCode, CurrencyCode } from "@/types/locale";

export const languages: {
  code: LanguageCode;
  name: string;
  nativeName: string;
  direction: "rtl" | "ltr";
}[] = [
  { code: "ar", name: "Arabic", nativeName: "العربية", direction: "rtl" },
  { code: "en", name: "English", nativeName: "English", direction: "ltr" },
  { code: "fr", name: "French", nativeName: "Français", direction: "ltr" },
  { code: "es", name: "Spanish", nativeName: "Español", direction: "ltr" },
  { code: "de", name: "German", nativeName: "Deutsch", direction: "ltr" },
  { code: "tr", name: "Turkish", nativeName: "Türkçe", direction: "ltr" },
  { code: "zh", name: "Chinese", nativeName: "中文", direction: "ltr" },
  { code: "ja", name: "Japanese", nativeName: "日本語", direction: "ltr" },
  { code: "pt", name: "Portuguese", nativeName: "Português", direction: "ltr" },
];

export const currencies: {
  code: CurrencyCode;
  name: string;
  symbol: string;
}[] = [
  { code: "EGP", name: "Egyptian Pound", symbol: "ج.م" },
  { code: "USD", name: "US Dollar", symbol: "$" },
];

export const defaultLanguage: LanguageCode = "ar";
export const defaultCurrency: CurrencyCode = "EGP";

export function getLanguageDirection(language: LanguageCode) {
  return languages.find((item) => item.code === language)?.direction ?? "rtl";
}
