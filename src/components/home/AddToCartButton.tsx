"use client";

import { useState } from "react";
import type { Product } from "@/types/product";
import type { LanguageCode } from "@/types/locale";
import { useAppDispatch } from "@/store/hooks";
import { addToCart } from "@/features/cart/cartSlice";
import { useTranslation } from "@/hooks/useTranslation";
import { getRequiredVariantGroups } from "@/lib/productVariants";
import styles from "./AddToCartButton.module.css";

interface AddToCartButtonProps {
  product: Product;
  selectedVariants?: Record<string, string>;
  disabled?: boolean;
}

const purchasedLabels: Record<LanguageCode, string> = {
  ar: "تم الشراء ✓",
  en: "Purchased ✓",
  fr: "Acheté ✓",
  es: "Comprado ✓",
  de: "Gekauft ✓",
  tr: "Satın alındı ✓",
  zh: "已购买 ✓",
  ja: "購入済み ✓",
  pt: "Comprado ✓",
};

export default function AddToCartButton({
  product,
  selectedVariants = {},
  disabled = false,
}: AddToCartButtonProps) {
  const dispatch = useAppDispatch();
  const { t, language } = useTranslation();
  const [isPurchased, setIsPurchased] = useState(false);

  const isUnavailable =
    !product.isAvailable || product.stock <= 0;

  const requiresSelection = getRequiredVariantGroups(product.variants).some(
    (group) => !selectedVariants[group]
  );

  function handleClick() {
    if (isPurchased || disabled || isUnavailable || requiresSelection) {
      return;
    }

    dispatch(
      addToCart({
        product,
        selectedVariants,
      })
    );

    setIsPurchased(true);
  }

  return (
    <button
      type="button"
      className={`${styles.button} ${
        isPurchased ? styles.purchased : ""
      }`}
      disabled={
        disabled ||
        isUnavailable ||
        requiresSelection ||
        isPurchased
      }
      onClick={handleClick}
    >
      {requiresSelection
        ? t.selectOptions
        : isPurchased
          ? purchasedLabels[language]
          : t.addToCart}
    </button>
  );
}
