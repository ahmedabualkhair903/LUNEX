
"use client";

import { useState } from "react";
import type { ProductVariant } from "@/types/product";
import { getTranslatedVariantName } from "@/lib/productVariants";
import { getLocalizedProductAttribute } from "@/lib/productLocalization";
import { useTranslation } from "@/hooks/useTranslation";
import styles from "./ProductVariants.module.css";

interface ProductVariantsProps {
  variants: ProductVariant[];
  onChange?: (selectedVariants: Record<string, string>) => void;
}

export default function ProductVariants({
  variants,
  onChange,
}: ProductVariantsProps) {
  const [selectedVariants, setSelectedVariants] = useState<
    Record<string, string>
  >({});

  const { t, language } = useTranslation();

  if (!variants.length) return null;

  const variantGroups = Object.groupBy(
    variants,
    (variant) => variant.name
  );

  const handleSelect = (name: string, value: string) => {
    const updatedVariants = {
      ...selectedVariants,
      [name]: value,
    };

    setSelectedVariants(updatedVariants);
    onChange?.(updatedVariants);
  };

  return (
    <div className={styles.container}>
      {Object.entries(variantGroups).map(([name, options]) => (
        <div key={name} className={styles.group}>
          <h3>
            {getLocalizedProductAttribute(
              getTranslatedVariantName(name, t.size),
              language
            )}
          </h3>

          <div className={styles.options}>
            {options?.map((option) => {
              const isSelected =
                selectedVariants[name] === option.value;

              const localizedValue = getLocalizedProductAttribute(
                option.value,
                language
              );

              return (
                <button
                  key={option.id}
                  type="button"
                  disabled={!option.available}
                  className={`${styles.option} ${
                    isSelected ? styles.selected : ""
                  }`}
                  onClick={() =>
                    handleSelect(name, option.value)
                  }
                  aria-label={
                    !option.available
                      ? `${localizedValue} - ${t.unavailable}`
                      : localizedValue
                  }
                  title={
                    !option.available
                      ? t.unavailable
                      : localizedValue
                  }
                >
                  {localizedValue}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
