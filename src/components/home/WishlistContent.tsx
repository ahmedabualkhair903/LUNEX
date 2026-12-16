
"use client";

import Link from "next/link";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  selectWishlistItems,
  toggleWishlist,
  clearWishlist,
} from "@/features/wishlist/wishlistSlice";
import ProductCard from "./ProductCard";
import styles from "./WishlistContent.module.css";
import { useTranslation } from "@/hooks/useTranslation";

export default function WishlistContent() {
  const dispatch = useAppDispatch();
  const items = useAppSelector(selectWishlistItems);
  const { t } = useTranslation();

  if (items.length === 0) {
    return (
      <div className={styles.empty}>
        <span className={styles.icon}>♡</span>
        <h2>{t.emptyWishlist}</h2>
        <p>{t.wishlistEmptyDescription}</p>
        <Link href="/products" className={styles.shopButton}>
          {t.browseProducts}
        </Link>
      </div>
    );
  }

  return (
    <section className={styles.container}>
      <div className={styles.header}>
        <p>{items.length} {t.itemsInWishlist}</p>

        <button
          type="button"
          onClick={() => dispatch(clearWishlist())}
          className={styles.clearButton}
        >
          {t.clearWishlist}
        </button>
      </div>

      <div className={styles.grid}>
        {items.map((product) => (
          <div key={product.id} className={styles.item}>
            <ProductCard product={product} />
            <button
              type="button"
              className={styles.removeButton}
              onClick={() => dispatch(toggleWishlist(product))}
            >
              {t.removeFromWishlist}
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
