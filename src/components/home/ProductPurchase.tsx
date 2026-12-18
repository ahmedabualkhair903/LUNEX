"use client";

import { useState } from "react";
import type { Product } from "@/types/product";
import type { LanguageCode } from "@/types/locale";
import {
  getRequiredVariantGroups,
  getSelectableProductVariants,
} from "@/lib/productVariants";
import ProductVariants from "./ProductVariants";
import AddToCartButton from "./AddToCartButton";
import styles from "./ProductPurchase.module.css";

interface ProductPurchaseProps {
  product: Product;
}

const quantityLabels: Record<LanguageCode, string> = {
  ar: "الكمية",
  en: "Quantity",
  fr: "Quantité",
  es: "Cantidad",
  de: "Menge",
  tr: "Adet",
  zh: "数量",
  ja: "数量",
  pt: "Quantidade",
};

const decreaseLabels: Record<LanguageCode, string> = {
  ar: "تقليل الكمية",
  en: "Decrease quantity",
  fr: "Diminuer la quantité",
  es: "Reducir cantidad",
  de: "Menge verringern",
  tr: "Adedi azalt",
  zh: "减少数量",
  ja: "数量を減らす",
  pt: "Diminuir quantidade",
};

const increaseLabels: Record<LanguageCode, string> = {
  ar: "زيادة الكمية",
  en: "Increase quantity",
  fr: "Augmenter la quantité",
  es: "Aumentar cantidad",
  de: "Menge erhöhen",
  tr: "Adedi artır",
  zh: "增加数量",
  ja: "数量を増やす",
  pt: "Aumentar quantidade",
};

export default function ProductPurchase({
  product,
}: ProductPurchaseProps) {
  const [selectedVariants, setSelectedVariants] = useState<
    Record<string, string>
  >({});
  const [quantity, setQuantity] = useState(1);
  const selectableVariants = getSelectableProductVariants(product.variants);
  const requiredGroups = getRequiredVariantGroups(product.variants);
  const allVariantsSelected = requiredGroups.every(
    (name) => Boolean(selectedVariants[name])
  );

  const canAddToCart =
    product.isAvailable &&
    product.stock > 0 &&
    allVariantsSelected;
  const maxQuantity = Math.max(1, product.stock);

  return (
    <div className={styles.purchase}>
      {selectableVariants.length > 0 && (
        <ProductVariants
          variants={selectableVariants}
          onChange={setSelectedVariants}
        />
      )}

      <div className={styles.quantityRow}>
        <span className={styles.quantityLabel}>{quantityLabels.ar}</span>
        <div className={styles.quantityControl} dir="ltr">
          <button
            type="button"
            onClick={() => setQuantity((current) => Math.max(1, current - 1))}
            disabled={quantity <= 1 || !canAddToCart}
            aria-label={decreaseLabels.ar}
          >
            −
          </button>
          <output aria-live="polite">{quantity}</output>
          <button
            type="button"
            onClick={() =>
              setQuantity((current) => Math.min(maxQuantity, current + 1))
            }
            disabled={quantity >= maxQuantity || !canAddToCart}
            aria-label={increaseLabels.ar}
          >
            +
          </button>
        </div>
        <span className={styles.stockHint}>
          {product.stock} قطعة متاحة
        </span>
      </div>

      <AddToCartButton
        product={product}
        selectedVariants={selectedVariants}
        quantity={quantity}
        disabled={!canAddToCart}
      />
    </div>
  );
}
