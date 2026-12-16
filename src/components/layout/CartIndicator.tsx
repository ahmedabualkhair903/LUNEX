
"use client";

import Link from "next/link";
import { ShoppingCart } from "lucide-react";

import { useAppSelector } from "@/store/hooks";
import { selectCartTotalQuantity } from "@/features/cart/cartSlice";
import { useTranslation } from "@/hooks/useTranslation";

import styles from "./CartIndicator.module.css";

export default function CartIndicator() {
  const totalQuantity = useAppSelector(selectCartTotalQuantity);
  const { t } = useTranslation();

  return (
    <Link href="/cart" className={styles.cart} aria-label={t.cart}>
      <span className={styles.iconWrapper}>
        <ShoppingCart size={21} strokeWidth={1.8} />

        {totalQuantity > 0 && (
          <span className={styles.count}>
            {totalQuantity > 99 ? "99+" : totalQuantity}
          </span>
        )}
      </span>

      <span className={styles.label}>{t.cart}</span>
    </Link>
  );
}
