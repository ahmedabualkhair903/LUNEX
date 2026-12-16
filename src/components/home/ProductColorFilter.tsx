"use client";

import type { ProductColorId } from "@/types/product";
import { productColorOptions } from "@/data/productColors";
import { useTranslation } from "@/hooks/useTranslation";
import styles from "./ProductColorFilter.module.css";

interface ProductColorFilterProps {
  selectedColor: ProductColorId | null;
  colors: ProductColorId[];
  onChange: (color: ProductColorId | null) => void;
}

export default function ProductColorFilter({
  selectedColor,
  colors,
  onChange,
}: ProductColorFilterProps) {
  const { t } = useTranslation();
  const visibleColors = productColorOptions.filter(({ id }) =>
    colors.includes(id)
  );

  return (
    <fieldset className={styles.filter}>
      <legend className={styles.legend}>{t.colorFilter}</legend>

      <div className={styles.options}>
        {visibleColors.map(({ id, swatch }) => {
          const colorName = t.colorNames[id];
          const selected = selectedColor === id;

          return (
            <button
              key={id}
              type="button"
              className={`${styles.option} ${
                selected ? styles.selected : ""
              }`}
              onClick={() => onChange(selected ? null : id)}
              aria-label={colorName}
              aria-pressed={selected}
              title={colorName}
            >
              <span
                className={styles.swatch}
                style={{ background: swatch }}
                aria-hidden="true"
              />
              <span>{colorName}</span>
            </button>
          );
        })}
      </div>

      {selectedColor && (
        <button
          type="button"
          className={styles.clear}
          onClick={() => onChange(null)}
        >
          {t.clearColorFilter}
        </button>
      )}
    </fieldset>
  );
}
