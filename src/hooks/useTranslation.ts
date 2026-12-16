
"use client";

import { useAppSelector } from "@/store/hooks";
import { selectLanguage } from "@/features/settings/settingsSlice";
import { translations } from "@/data/translations";

export function useTranslation() {
  const language = useAppSelector(selectLanguage);

  const t = translations[language];

  return {
    t,
    language,
  };
}
