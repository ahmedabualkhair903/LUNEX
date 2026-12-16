
export type LanguageCode =
  | "ar"
  | "en"
  | "fr"
  | "es"
  | "de"
  | "tr"
  | "zh"
  | "ja"
  | "pt";

export type CurrencyCode = "EGP" | "USD";

export interface LocaleSettings {
  language: LanguageCode;
  currency: CurrencyCode;
}
