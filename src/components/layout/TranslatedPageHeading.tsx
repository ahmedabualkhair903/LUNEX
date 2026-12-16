"use client";

import { useTranslation } from "@/hooks/useTranslation";
import type { TranslationTextKey } from "@/data/translations";

interface TranslatedPageHeadingProps {
  titleKey: TranslationTextKey;
  descriptionKey?: TranslationTextKey;
  className?: string;
  descriptionClassName?: string;
}

export default function TranslatedPageHeading({
  titleKey,
  descriptionKey,
  className,
  descriptionClassName,
}: TranslatedPageHeadingProps) {
  const { t } = useTranslation();

  return (
    <>
      <h1 className={className}>{t[titleKey]}</h1>
      {descriptionKey && (
        <p className={descriptionClassName}>{t[descriptionKey]}</p>
      )}
    </>
  );
}
