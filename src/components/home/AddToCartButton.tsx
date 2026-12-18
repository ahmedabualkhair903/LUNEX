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
  quantity?: number;
  disabled?: boolean;
}

const purchasedLabels: Record<LanguageCode, string> = {
  ar: "تمت الإضافة للسلة ✓",
  en: "Added to cart ✓",
  fr: "Ajouté au panier ✓",
  es: "Añadido al carrito ✓",
  de: "In den Warenkorb ✓",
  tr: "Sepete eklendi ✓",
  zh: "已加入购物车 ✓",
  ja: "カートに追加しました ✓",
  pt: "Adicionado ao carrinho ✓",
};

export default function AddToCartButton({
  product,
  selectedVariants = {},
  quantity = 1,
  disabled = false,
}: AddToCartButtonProps) {
  const dispatch = useAppDispatch();
  const { t, language } = useTranslation();
  const [isPurchased, setIsPurchased] = useState(false);

  const isUnavailable = !product.isAvailable || product.stock <= 0;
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
        quantity,
      })
    );

    setIsPurchased(true);
  }

  return (
    <button
      type="button"
      className={`${styles.button} ${isPurchased ? styles.purchased : ""}`}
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
