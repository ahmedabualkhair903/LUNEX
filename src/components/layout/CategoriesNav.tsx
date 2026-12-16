"use client";

import { useTranslation } from "@/hooks/useTranslation";
import Link from "next/link";
import styles from "./CategoriesNav.module.css";

export default function CategoriesNav() {
  const { t } = useTranslation();
  return (
    <nav
      className={styles.categoriesNav}
      aria-label={t.categoryNavLabel}
    >
      <Link href="/">{t.home}</Link>
      <Link href="/categories">{t.categories}</Link>
      <Link href="/products">{t.products}</Link>
    </nav>
  );
}
