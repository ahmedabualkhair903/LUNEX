
"use client";

import Link from "next/link";

import { getCategoryTranslation } from "@/data/categories";

import { selectCategories } from "@/features/categories/categoriesSlice";
import { selectLanguage } from "@/features/settings/settingsSlice";

import { useAppSelector } from "@/store/hooks";
import { useTranslation } from "@/hooks/useTranslation";

import styles from "./CategoryNavigation.module.css";

export default function CategoryNavigation() {
  const categories = useAppSelector(selectCategories);
  const language = useAppSelector(selectLanguage);

  const { t } = useTranslation();

  const direction = language === "ar" ? "rtl" : "ltr";

  return (
    <div
      key={language}
      dir={direction}
      className={styles.navigation}
    >
      <div className={styles.allItems}>
        <Link href="/products" className={styles.allItemsLink}>
          <span className={styles.menuIcon}>☰</span>
          <span>{t.allCategories}</span>
          <span className={styles.arrow}>⌄</span>
        </Link>

        <div className={styles.dropdown}>
          {categories.map((category) => {
            const translation = getCategoryTranslation(
              category.slug,
              language
            );

            const categoryName =
              language === "ar"
                ? category.name
                : translation?.name ?? category.name;

            return (
              <Link
                key={category.id}
                href={`/products?category=${category.slug}`}
                className={styles.dropdownLink}
              >
                <span>{categoryName}</span>
                <span className={styles.dropdownArrow}>›</span>
              </Link>
            );
          })}
        </div>
      </div>

      <nav
        className={styles.categoryLinks}
        aria-label={t.categoryNavLabel}
      >
        {categories.map((category) => {
          const translation = getCategoryTranslation(
            category.slug,
            language
          );

          const categoryName =
            language === "ar"
              ? category.name
              : translation?.name ?? category.name;

          return (
            <Link
              key={category.id}
              href={`/products?category=${category.slug}`}
              className={styles.categoryLink}
            >
              {categoryName}
            </Link>
          );
        })}
      </nav>

      <div className={styles.extraLinks}>
        <Link href="/products" className={styles.premiumLink}>
          <span>♛</span>
          Premium
        </Link>
      </div>
    </div>
  );
}
