
"use client";

import Link from "next/link";
import { Heart } from "lucide-react";

import { useAppSelector } from "@/store/hooks";
import { useTranslation } from "@/hooks/useTranslation";

import styles from "./StoreIndicators.module.css";

export default function StoreIndicators() {
  const { t } = useTranslation();

  const wishlistCount = useAppSelector(
    (state) => state.wishlist.items.length
  );

  return (
    <Link
      href="/wishlist"
      className={styles.link}
      aria-label={t.wishlist}
    >
      <span className={styles.iconWrapper}>
        <Heart size={21} strokeWidth={1.8} />

        {wishlistCount > 0 && (
          <span className={styles.count}>
            {wishlistCount > 99 ? "99+" : wishlistCount}
          </span>
        )}
      </span>

      <span className={styles.label}>{t.wishlist}</span>
    </Link>
  );
}
