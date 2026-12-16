
"use client";

import { useState } from "react";
import Link from "next/link";
import {
  categories,
  getCategoryTranslation,
} from "@/data/categories";
import { useAppSelector } from "@/store/hooks";
import { selectLanguage } from "@/features/settings/settingsSlice";
import { useTranslation } from "@/hooks/useTranslation";
import styles from "./MobileMenu.module.css";

export default function MobileMenu() {
  const [isOpen, setIsOpen] = useState(false);

  const language = useAppSelector(selectLanguage);
  const { t } = useTranslation();

  return (
    <div className={styles.wrapper}>
      <button
        type="button"
        className={styles.menuButton}
        onClick={() => setIsOpen(true)}
        aria-label="Open navigation menu"
        aria-expanded={isOpen}
        aria-controls="mobile-navigation"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>

      {isOpen && (
        <div className={styles.overlay} onClick={() => setIsOpen(false)}>
          <aside
            id="mobile-navigation"
            className={styles.panel}
            onClick={(event) => event.stopPropagation()}
            aria-label="Mobile navigation"
          >
            <div className={styles.panelHeader}>
              <span className={styles.panelTitle}>LUNEX</span>

              <button
                type="button"
                className={styles.closeButton}
                onClick={() => setIsOpen(false)}
                aria-label="Close navigation menu"
              >
                ×
              </button>
            </div>

            <Link
              href="/products"
              className={styles.allItems}
              onClick={() => setIsOpen(false)}
            >
              {t.allCategories}
            </Link>

            <div className={styles.categoryList}>
              {categories.map((category) => {
                const translation = getCategoryTranslation(
                  category.slug,
                  language
                );

                return (
                  <Link
                    key={category.id}
                    href={`/products?category=${category.slug}`}
                    className={styles.categoryLink}
                    onClick={() => setIsOpen(false)}
                  >
                    {translation.name}
                    <span aria-hidden="true">›</span>
                  </Link>
                );
              })}
            </div>

            <div className={styles.extraLinks}>

              <Link href="/account/login" onClick={() => setIsOpen(false)}>
                {t.login}
              </Link>

              <Link href="/cart" onClick={() => setIsOpen(false)}>
                {t.cart}
              </Link>

              <Link href="/wishlist" onClick={() => setIsOpen(false)}>
                {t.wishlist}
              </Link>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
