"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import { categories, getCategoryTranslation } from "@/data/categories";
import type { ProductColorId } from "@/types/product";
import styles from "./ProductFilters.module.css";

import { useTranslation } from "@/hooks/useTranslation";
import { isProductColorId } from "@/data/productColors";
import ProductColorFilter from "./ProductColorFilter";

import { useAppSelector } from "@/store/hooks";
import { selectCurrency } from "@/features/settings/settingsSlice";
import { convertCurrency } from "@/lib/currency";

interface ProductFiltersProps {
  clothingColors: ProductColorId[];
}

export default function ProductFilters({
  clothingColors,
}: ProductFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { t, language } = useTranslation();

  const currency = useAppSelector(selectCurrency);

  const [isMobileOpen, setIsMobileOpen] = useState(false);

  function updateFilter(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());

    if (value.trim()) {
      params.set(key, value.trim());
    } else {
      params.delete(key);
    }

    params.delete("page");

    if (key === "category") {
      params.delete("color");
    }

    const query = params.toString();

    router.push(query ? `/products?${query}` : "/products");
  }

  function updatePriceFilter(
    key: "minPrice" | "maxPrice",
    value: string
  ) {
    const trimmedValue = value.trim();

    if (!trimmedValue) {
      updateFilter(key, "");
      return;
    }

    const numericValue = Number(trimmedValue);

    if (!Number.isFinite(numericValue) || numericValue < 0) {
      return;
    }

    const priceInUSD = convertCurrency(
      numericValue,
      currency,
      "USD"
    );

    updateFilter(key, String(priceInUSD));
  }

  function getDisplayedPrice(key: "minPrice" | "maxPrice") {
    const storedValue = searchParams.get(key);

    if (storedValue === null) {
      return "";
    }

    const priceInUSD = Number(storedValue);

    if (!Number.isFinite(priceInUSD)) {
      return "";
    }

    return String(
      convertCurrency(priceInUSD, "USD", currency)
    );
  }

  function resetFilters() {
    const search = searchParams.get("search");

    router.push(
      search
        ? `/products?search=${encodeURIComponent(search)}`
        : "/products"
    );
  }

  const selectedColorParam = searchParams.get("color");

  const selectedColor = isProductColorId(selectedColorParam)
    ? selectedColorParam
    : null;

  return (
    <aside className={styles.filters}>
      <button
        type="button"
        className={styles.mobileTrigger}
        onClick={() => setIsMobileOpen(true)}
        aria-expanded={isMobileOpen}
      >
        <span className={styles.triggerIcon}>☷</span>
        {t.filterProducts}
        <span className={styles.triggerArrow}>⌄</span>
      </button>

      {isMobileOpen && (
        <button
          type="button"
          className={styles.backdrop}
          onClick={() => setIsMobileOpen(false)}
          aria-label="Close filters"
        />
      )}

      <div
        className={`${styles.panel} ${
          isMobileOpen ? styles.panelOpen : ""
        }`}
      >
        <div className={styles.header}>
          <h2>{t.filterProducts}</h2>

          <div className={styles.headerActions}>
            <button
              type="button"
              className={styles.resetButton}
              onClick={resetFilters}
            >
              {t.resetFilters}
            </button>

            <button
              type="button"
              className={styles.closeButton}
              onClick={() => setIsMobileOpen(false)}
              aria-label="Close filters"
            >
              ×
            </button>
          </div>
        </div>

        <div className={styles.body}>
          <div className={styles.group}>
            <label htmlFor="category">{t.category}</label>

            <select
              id="category"
              value={searchParams.get("category") ?? ""}
              onChange={(event) =>
                updateFilter("category", event.target.value)
              }
            >
              <option value="">{t.allCategories}</option>

              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {getCategoryTranslation(category.slug, language).name}
                </option>
              ))}
            </select>
          </div>

          {searchParams.get("category") === "cat-1" && (
            <ProductColorFilter
              selectedColor={selectedColor}
              colors={clothingColors}
              onChange={(color) =>
                updateFilter("color", color ?? "")
              }
            />
          )}

          <div className={styles.group}>
            <label>{t.price}</label>

            <div className={styles.priceInputs}>
              <input
                key={`min-${searchParams.get("minPrice") ?? ""}-${currency}`}
                type="number"
                min="0"
                placeholder={t.priceFrom}
                defaultValue={getDisplayedPrice("minPrice")}
                onBlur={(event) =>
                  updatePriceFilter(
                    "minPrice",
                    event.currentTarget.value
                  )
                }
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.currentTarget.blur();
                  }
                }}
              />

              <input
                key={`max-${searchParams.get("maxPrice") ?? ""}-${currency}`}
                type="number"
                min="0"
                placeholder={t.priceTo}
                defaultValue={getDisplayedPrice("maxPrice")}
                onBlur={(event) =>
                  updatePriceFilter(
                    "maxPrice",
                    event.currentTarget.value
                  )
                }
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.currentTarget.blur();
                  }
                }}
              />
            </div>
          </div>

          <div className={styles.group}>
            <label htmlFor="rating">{t.rating}</label>

            <select
              id="rating"
              value={searchParams.get("rating") ?? ""}
              onChange={(event) =>
                updateFilter("rating", event.target.value)
              }
            >
              <option value="">{t.allRatings}</option>
              <option value="4">4 {t.starsAndUp}</option>
              <option value="3">3 {t.starsAndUp}</option>
              <option value="2">2 {t.starsAndUp}</option>
            </select>
          </div>

          <div className={styles.group}>
            <label htmlFor="sort">{t.sortProducts}</label>

            <select
              id="sort"
              value={searchParams.get("sort") ?? ""}
              onChange={(event) =>
                updateFilter("sort", event.target.value)
              }
            >
              <option value="">{t.defaultSort}</option>
              <option value="price-asc">{t.priceLowHigh}</option>
              <option value="price-desc">{t.priceHighLow}</option>
              <option value="rating">{t.highestRated}</option>
              <option value="newest">{t.newest}</option>
            </select>
          </div>
        </div>
      </div>
    </aside>
  );
}