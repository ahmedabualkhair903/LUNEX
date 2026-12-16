
"use client";

import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/types/product";
import { calculateDiscount } from "@/lib/utils";
import AddToCartButton from "./AddToCartButton";
import styles from "./ProductCard.module.css";
import ProductActions from "./ProductActions";
import PriceDisplay from "./PriceDisplay";
import { useTranslation } from "@/hooks/useTranslation";
import { getProductTranslation } from "@/data/productTranslations";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { language } = useTranslation();
  const localizedProduct = getProductTranslation(product, language);

  const discount = product.originalPrice
    ? calculateDiscount(product.originalPrice, product.price)
    : 0;

  const productImage = product.images[0];

  return (
    <article className={styles.card}>
      <Link
        href={`/products/${product.slug}`}
        className={styles.imageLink}
        aria-label={localizedProduct.name}
      >
        <div className={styles.imageWrapper}>
          {productImage && (
            <Image
              src={productImage.url}
              alt={localizedProduct.name}
              fill
              unoptimized
              sizes="(max-width: 600px) 50vw, (max-width: 900px) 33vw, 25vw"
              className={styles.image}
            />
          )}

          {discount > 0 && (
            <span className={styles.discount}>
              -{discount}%
            </span>
          )}
        </div>
      </Link>

      <div className={styles.content}>
        <Link
          href={`/products/${product.slug}`}
          className={styles.name}
        >
          {localizedProduct.name}
        </Link>

        <div className={styles.rating} aria-label={`${product.rating}`}>
          <span className={styles.stars}>★</span>
          <span>{product.rating}</span>
          <span className={styles.reviews}>
            ({product.reviewsCount})
          </span>
        </div>

        <ProductActions product={product} />

        <div className={styles.price}>
          <strong>
            <PriceDisplay amount={product.price} sourceCurrency={product.currency} />
          </strong>

          {product.originalPrice && (
            <PriceDisplay amount={product.originalPrice} sourceCurrency={product.currency} />
          )}
        </div>

        <AddToCartButton product={product} />
      </div>
    </article>
  );
}
