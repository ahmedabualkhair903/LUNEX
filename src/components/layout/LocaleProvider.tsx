"use client";

import { useEffect } from "react";
import { useAppSelector } from "@/store/hooks";
import { selectLanguage } from "@/features/settings/settingsSlice";
import { getLanguageDirection } from "@/data/locale";

export default function LocaleProvider() {
  const language = useAppSelector(selectLanguage);
  const direction = getLanguageDirection(language);

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = direction;
  }, [language, direction]);

  return null;
}