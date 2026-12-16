"use client";

import { useTranslation } from "@/hooks/useTranslation";
import type { TranslationTextKey } from "@/data/translations";

interface TranslatedTextProps {
  textKey: TranslationTextKey;
  className?: string;
}

export default function TranslatedText({
  textKey,
  className,
}: TranslatedTextProps) {
  const { t } = useTranslation();
  return <span className={className}>{t[textKey]}</span>;
}
