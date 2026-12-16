
"use client";

import type { Product } from "@/types/product";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  toggleWishlist,
  selectIsInWishlist,
} from "@/features/wishlist/wishlistSlice";
import { useTranslation } from "@/hooks/useTranslation";
import styles from "./ProductActions.module.css";

interface ProductActionsProps {
  product: Product;
}

export default function ProductActions({
  product,
}: ProductActionsProps) {
  const dispatch = useAppDispatch();
  const { t } = useTranslation();

  const isInWishlist = useAppSelector((state) =>
    selectIsInWishlist(state, product.id)
  );

  return (
    <div className={styles.actions}>
      <button
        type="button"
        className={`${styles.action} ${
          isInWishlist ? styles.active : ""
        }`}
        onClick={() => dispatch(toggleWishlist(product))}
        aria-label={
          isInWishlist ? t.removeFromWishlist : t.addToWishlist
        }
        title={t.wishlist}
      >
        {isInWishlist ? "♥" : "♡"}
      </button>
    </div>
  );
}
