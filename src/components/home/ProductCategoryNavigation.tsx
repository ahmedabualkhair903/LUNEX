
"use client";

import Link from "next/link";

import { categories, getCategoryTranslation } from "@/data/categories";
import { useTranslation } from "@/hooks/useTranslation";

import styles from "@/app/(store)/products/ProductsPage.module.css";

interface ProductCategoryNavigationProps {
  selectedCategory?: string;
}

export default function ProductCategoryNavigation({
  selectedCategory,
}: ProductCategoryNavigationProps) {
  const { language, t } = useTranslation();

  return (
    <section className={styles.categoriesSection}>
      <div className={styles.sectionHeading}>
        <h2>{t.category}</h2>

        <Link
          href="/products"
          className={styles.allCategories}
        >
          {t.allCategories}
        </Link>
      </div>

      <div className={styles.categoriesGrid}>
        {categories.map((category) => {
          const isActive = selectedCategory === category.id;
          const translatedCategory = getCategoryTranslation(
            category.slug,
            language
          );

          return (
            <Link
              key={category.id}
              href={`/products?category=${encodeURIComponent(category.id)}`}
              className={`${styles.categoryCard} ${
                isActive ? styles.activeCategory : ""
              }`}
              aria-current={isActive ? "page" : undefined}
            >
              <span className={styles.categoryName}>
                {translatedCategory.name}
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
