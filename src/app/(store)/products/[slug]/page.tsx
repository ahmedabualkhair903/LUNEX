
"use client";

import { useMemo } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";

import {
  categories,
  getCategoryTranslation,
} from "@/data/categories";
import { selectProducts } from "@/features/products/productsSlice";
import { useAppSelector } from "@/store/hooks";

import ProductCard from "@/components/home/ProductCard";
import ProductGallery from "@/components/home/ProductGallery";
import ProductPurchase from "@/components/home/ProductPurchase";
import ProductReviews from "@/components/home/ProductReviews";
import PriceDisplay from "@/components/home/PriceDisplay";

import TranslatedText from "@/components/layout/TranslatedText";
import LocalizedProductText from "@/components/home/LocalizedProductText";

import { useTranslation } from "@/hooks/useTranslation";
import { getLocalizedProductAttribute } from "@/lib/productLocalization";

import type { LanguageCode } from "@/types/locale";

import styles from "./ProductDetails.module.css";

const loadingMessages: Record<LanguageCode, string> = {
  ar: "جاري تحميل بيانات المنتج...",
  en: "Loading product details...",
  fr: "Chargement des détails du produit...",
  es: "Cargando los detalles del producto...",
  de: "Produktdetails werden geladen...",
  tr: "Ürün bilgileri yükleniyor...",
  zh: "正在加载商品详情...",
  ja: "商品情報を読み込んでいます...",
  pt: "Carregando detalhes do produto...",
};

export default function ProductDetailsPage() {
  const params = useParams<{ slug: string }>();
  const slug = params.slug;

  const products = useAppSelector(selectProducts);
  const { language } = useTranslation();

  const product = useMemo(
    () => products.find((item) => item.slug === slug),
    [products, slug]
  );

  const category = useMemo(
    () => categories.find((item) => item.id === product?.categoryId),
    [product]
  );

  const localizedCategory = category
    ? getCategoryTranslation(category.slug, language)
    : undefined;

  const relatedProducts = useMemo(() => {
    if (!product) return [];

    return products
      .filter(
        (item) =>
          item.categoryId === product.categoryId &&
          item.id !== product.id
      )
      .slice(0, 4);
  }, [products, product]);

  if (!product) {
    return (
      <main className={styles.page}>
        <div className={styles.breadcrumb}>
          <Link href="/">
            <TranslatedText textKey="home" />
          </Link>

          <span>/</span>

          <span>{loadingMessages[language]}</span>
        </div>
      </main>
    );
  }

  return (
    <main className={styles.page}>
      <div className={styles.breadcrumb}>
        <Link href="/">
          <TranslatedText textKey="home" />
        </Link>

        <span>/</span>

        <Link href="/categories">
          <TranslatedText textKey="categories" />
        </Link>

        {category && (
          <>
            <span>/</span>

            <Link href={`/categories/${category.slug}`}>
              {localizedCategory?.name ?? category.name}
            </Link>
          </>
        )}

        <span>/</span>

        <span>
          <LocalizedProductText product={product} field="name" />
        </span>
      </div>

      <section className={styles.product}>
        <ProductGallery product={product} />

        <div className={styles.info}>
          {product.brand && (
            <span className={styles.brand}>
              {product.brand}
            </span>
          )}

          <h1>
            <LocalizedProductText product={product} field="name" />
          </h1>

          <div className={styles.rating}>
            <span>★ {product.rating}</span>

            <span>
              (
              <a href="#reviews">
                {product.reviewsCount}{" "}
                <TranslatedText textKey="reviews" />
              </a>
              )
            </span>
          </div>

          <div className={styles.price}>
            <strong>
              <PriceDisplay
                amount={product.price}
                sourceCurrency={product.currency}
              />
            </strong>

            {product.originalPrice && (
              <PriceDisplay
                amount={product.originalPrice}
                sourceCurrency={product.currency}
              />
            )}
          </div>

          <p className={styles.description}>
            <LocalizedProductText
              product={product}
              field="description"
            />
          </p>

          <ProductPurchase
            key={product.id}
            product={product}
          />

          <div className={styles.stock}>
            {product.isAvailable && product.stock > 0 ? (
              <>
                {product.stock}{" "}
                <TranslatedText textKey="inStockWithCount" />
              </>
            ) : (
              <TranslatedText textKey="outOfStockNow" />
            )}
          </div>
        </div>
      </section>

      {product.specifications &&
        product.specifications.length > 0 && (
          <section className={styles.specifications}>
            <h2>
              <TranslatedText textKey="specifications" />
            </h2>

            <div className={styles.specificationList}>
              {product.specifications.map((spec, index) => (
                <div
                  key={index}
                  className={styles.specification}
                >
                  <span>
                    {getLocalizedProductAttribute(
                      spec.name,
                      language
                    )}
                  </span>

                  <strong>
                    {getLocalizedProductAttribute(
                      spec.value,
                      language
                    )}
                  </strong>
                </div>
              ))}
            </div>
          </section>
        )}

      <ProductReviews
        key={product.id}
        product={product}
      />

      {relatedProducts.length > 0 && (
        <section className={styles.related}>
          <h2>
            <TranslatedText textKey="relatedProducts" />
          </h2>

          <div className={styles.relatedGrid}>
            {relatedProducts.map((item) => (
              <ProductCard
                key={item.id}
                product={item}
              />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
