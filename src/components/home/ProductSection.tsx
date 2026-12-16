
"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import type { Product } from "@/types/product";
import ProductCard from "./ProductCard";
import { useTranslation } from "@/hooks/useTranslation";
import styles from "./ProductSection.module.css";

interface ProductSectionProps {
  title: string;
  subtitle?: string;
  products: Product[];
  viewAllHref?: string;
  filterContent?: ReactNode;
}

export default function ProductSection({
  title,
  subtitle,
  products,
  viewAllHref,
  filterContent,
}: ProductSectionProps) {
  const { t } = useTranslation();

  return (
    <section className={styles.section}>
      <div className={styles.header}>
        <div>
          <h2>{title}</h2>

          {subtitle && <p>{subtitle}</p>}
        </div>

        {viewAllHref && (
          <Link href={viewAllHref} className={styles.viewAll}>
            {t.viewAll}
          </Link>
        )}
      </div>

      {filterContent}

      {products.length > 0 ? (
        <div className={styles.grid}>
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
            />
          ))}
        </div>
      ) : (
        <p className={styles.empty}>
          {t.noProductsAvailable}
        </p>
      )}
    </section>
  );
}
