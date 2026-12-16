
"use client";

import type { Product } from "@/types/product";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  toggleWishlist,
  selectIsInWishlist,
} from "@/features/wishlist/wishlistSlice";
import styles from "./WishlistButton.module.css";
import { useTranslation } from "@/hooks/useTranslation";

interface WishlistButtonProps {
  product: Product;
}

export default function WishlistButton({
  product,
}: WishlistButtonProps) {
  const dispatch = useAppDispatch();
  const { t } = useTranslation();

  const isInWishlist = useAppSelector((state) =>
    selectIsInWishlist(state, product.id)
  );

  return (
    <button
      type="button"
      className={`${styles.button} ${
        isInWishlist ? styles.active : ""
      }`}
      onClick={() => dispatch(toggleWishlist(product))}
      aria-label={
        isInWishlist ? t.removeFromWishlist : t.addToWishlist
      }
      aria-pressed={isInWishlist}
      title={isInWishlist ? t.removeFromWishlist : t.addToWishlist}
    >
      <span aria-hidden="true">
        {isInWishlist ? "♥" : "♡"}
      </span>
    </button>
  );
}
