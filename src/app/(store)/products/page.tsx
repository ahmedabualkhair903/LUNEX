
"use client";

import { Suspense, useMemo } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

import {
  filterProducts,
  getProductsByCategory,
} from "@/lib/products";

import { selectProducts } from "@/features/products/productsSlice";
import { useAppSelector } from "@/store/hooks";

import ProductCard from "@/components/home/ProductCard";
import ProductFilters from "@/components/home/ProductFilters";
import ProductCategoryNavigation from "@/components/home/ProductCategoryNavigation";
import TranslatedPageHeading from "@/components/layout/TranslatedPageHeading";
import TranslatedText from "@/components/layout/TranslatedText";

import {
  getConfirmedDisplayedColors,
  isProductColorId,
} from "@/data/productColors";

import type { ProductColorId } from "@/types/product";

import styles from "./ProductsPage.module.css";

const PRODUCTS_PER_PAGE = 12;

function parsePrice(value: string | null) {
  if (!value) return undefined;

  const number = Number(value);

  return Number.isFinite(number) && number >= 0
    ? number
    : undefined;
}

function parsePage(value: string | null) {
  if (!value) return 1;

  const number = Number(value);

  return Number.isInteger(number) && number > 0 ? number : 1;
}

function parseColor(value: string | null): ProductColorId | undefined {
  if (!value || !isProductColorId(value)) {
    return undefined;
  }

  return value;
}

function ProductsPageContent() {
  const searchParams = useSearchParams();
  const products = useAppSelector(selectProducts);

  const paramsKey = searchParams.toString();

  const params = useMemo(
    () => new URLSearchParams(paramsKey),
    [paramsKey]
  );

  const search = params.get("search") ?? undefined;
  const category = params.get("category") ?? undefined;
  const minPrice = params.get("minPrice");
  const maxPrice = params.get("maxPrice");
  const rating = params.get("rating");
  const sort = params.get("sort") ?? undefined;
  const color = params.get("color");
  const featured = params.get("featured");
  const bestSeller = params.get("bestSeller");
  const page = params.get("page");

  const isClothingCategory =
    category === "clothing" || category === "cat-1";

  const filteredProducts = useMemo(() => {
    return filterProducts(
      {
        search,
        category,
        minPrice: parsePrice(minPrice),
        maxPrice: parsePrice(maxPrice),
        rating: parsePrice(rating),
        sort,
        featured: featured === "true",
        bestSeller: bestSeller === "true",
        color: isClothingCategory ? parseColor(color) : undefined,
      },
      products
    );
  }, [
    products,
    search,
    category,
    minPrice,
    maxPrice,
    rating,
    sort,
    featured,
    bestSeller,
    color,
    isClothingCategory,
  ]);

  const totalProducts = filteredProducts.length;

  const totalPages = Math.ceil(
    totalProducts / PRODUCTS_PER_PAGE
  );

  const currentPage = Math.min(
    parsePage(page),
    Math.max(totalPages, 1)
  );

  const startIndex = (currentPage - 1) * PRODUCTS_PER_PAGE;

  const displayedProducts = filteredProducts.slice(
    startIndex,
    startIndex + PRODUCTS_PER_PAGE
  );

  const clothingColors = useMemo(
    () =>
      getConfirmedDisplayedColors(
        getProductsByCategory("cat-1", products)
      ),
    [products]
  );

  function getPageHref(nextPage: number) {
    const query = new URLSearchParams(paramsKey);

    query.delete("page");

    if (nextPage > 1) {
      query.set("page", String(nextPage));
    }

    return `/products?${query.toString()}`;
  }

  const firstVisiblePage = Math.max(
    1,
    Math.min(currentPage - 2, totalPages - 4)
  );

  const visiblePages = Array.from(
    { length: Math.min(totalPages, 5) },
    (_, index) => firstVisiblePage + index
  );

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <TranslatedPageHeading
          titleKey="allProductsTitle"
          descriptionKey="allProductsDescription"
        />
      </header>

      <ProductCategoryNavigation selectedCategory={category} />

      <div className={styles.content}>
        <aside className={styles.filters}>
          <Suspense
            fallback={
              <p>
                <TranslatedText textKey="loadingFilters" />
              </p>
            }
          >
            <ProductFilters clothingColors={clothingColors} />
          </Suspense>
        </aside>

        <section className={styles.results}>
          <div className={styles.resultsToolbar}>
            <div className={styles.resultsToolbarStart}>
              <span className={styles.resultsAccent} />

              <div className={styles.resultsTitle}>
                <strong>
                  <TranslatedText textKey="allProductsTitle" />
                </strong>

                <p className={styles.count}>
                  <TranslatedText textKey="productCount" />:{" "}
                  {totalProducts}
                </p>
              </div>
            </div>
          </div>

          {displayedProducts.length > 0 ? (
            <>
              <div className={styles.grid}>
                {displayedProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                  />
                ))}
              </div>

              {totalPages > 1 && (
                <nav
                  className={styles.pagination}
                  aria-label="Products pagination"
                >
                  {currentPage > 1 && (
                    <Link
                      href={getPageHref(currentPage - 1)}
                      className={styles.pageArrow}
                      aria-label="Previous page"
                    >
                      ‹
                    </Link>
                  )}

                  {visiblePages.map((pageNumber) => (
                    <Link
                      key={pageNumber}
                      href={getPageHref(pageNumber)}
                      className={`${styles.pageNumber} ${
                        pageNumber === currentPage
                          ? styles.activePage
                          : ""
                      }`}
                      aria-current={
                        pageNumber === currentPage ? "page" : undefined
                      }
                    >
                      {pageNumber}
                    </Link>
                  ))}

                  {currentPage < totalPages && (
                    <Link
                      href={getPageHref(currentPage + 1)}
                      className={styles.pageArrow}
                      aria-label="Next page"
                    >
                      ›
                    </Link>
                  )}
                </nav>
              )}
            </>
          ) : (
            <div className={styles.emptyState}>
              <h2>
                <TranslatedText textKey="noProductsTitle" />
              </h2>

              <p>
                <TranslatedText textKey="noProductsDescription" />
              </p>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={null}>
      <ProductsPageContent />
    </Suspense>
  );
}
