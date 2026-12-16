
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { FormEvent, KeyboardEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { useTranslation } from "@/hooks/useTranslation";
import { useAppSelector } from "@/store/hooks";
import { selectLanguage } from "@/features/settings/settingsSlice";
import { selectProducts } from "@/features/products/productsSlice";

import {
  getProductSearchText,
  getProductTranslation,
} from "@/data/productTranslations";

import PriceDisplay from "@/components/home/PriceDisplay";
import { searchTranslations } from "@/data/searchTranslations";

import styles from "./SearchBar.module.css";

function normalizeSearch(value: string) {
  return value
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f\u064B-\u065F\u0670]/g, "");
}

export default function SearchBar() {
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);

  const { t } = useTranslation();
  const language = useAppSelector(selectLanguage);
  const products = useAppSelector(selectProducts);

  const labels =
    searchTranslations[language] ?? searchTranslations.en;

  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const normalizedQuery = normalizeSearch(query);

  const suggestions = useMemo(() => {
    if (normalizedQuery.length < 2) {
      return [];
    }

    const searchTerms = normalizedQuery
      .split(/\s+/)
      .filter(Boolean);

    return products
      .filter((product) => {
        if (!product.isAvailable) {
          return false;
        }

        const searchableText = normalizeSearch(
          [
            getProductSearchText(product),
            product.brand ?? "",
          ].join(" ")
        );

        return searchTerms.every((term) =>
          searchableText.includes(term)
        );
      })
      .sort((a, b) => {
        const aName = normalizeSearch(
          getProductTranslation(a, language).name
        );

        const bName = normalizeSearch(
          getProductTranslation(b, language).name
        );

        const aStartsWith = aName.startsWith(normalizedQuery);
        const bStartsWith = bName.startsWith(normalizedQuery);

        if (aStartsWith && !bStartsWith) return -1;
        if (!aStartsWith && bStartsWith) return 1;

        return 0;
      })
      .slice(0, 6);
  }, [normalizedQuery, language, products]);

  const showSuggestions =
    isOpen && normalizedQuery.length >= 2;

  useEffect(() => {
    function handleOutsideClick(event: PointerEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
        setActiveIndex(-1);
      }
    }

    document.addEventListener("pointerdown", handleOutsideClick);

    return () => {
      document.removeEventListener(
        "pointerdown",
        handleOutsideClick
      );
    };
  }, []);

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const params = new URLSearchParams();

    if (query.trim()) {
      params.set("search", query.trim());
    }

    setIsOpen(false);
    setActiveIndex(-1);

    router.push(`/products?${params.toString()}`);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (!showSuggestions || suggestions.length === 0) {
      if (event.key === "Escape") {
        setIsOpen(false);
        setActiveIndex(-1);
      }

      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();

      setActiveIndex((current) =>
        current < suggestions.length - 1 ? current + 1 : 0
      );
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();

      setActiveIndex((current) =>
        current > 0 ? current - 1 : suggestions.length - 1
      );
    }

    if (event.key === "Escape") {
      setIsOpen(false);
      setActiveIndex(-1);
    }

    if (event.key === "Enter" && activeIndex >= 0) {
      event.preventDefault();

      const selectedProduct = suggestions[activeIndex];

      if (selectedProduct) {
        setIsOpen(false);
        router.push(`/products/${selectedProduct.slug}`);
      }
    }
  }

  return (
    <div className={styles.searchContainer} ref={containerRef}>
      <form
        className={styles.search}
        action="/products"
        onSubmit={submitSearch}
      >
        <input
          type="search"
          name="search"
          value={query}
          placeholder={t.searchPlaceholder}
          aria-label={t.searchAria}
          autoComplete="off"
          role="combobox"
          aria-expanded={showSuggestions}
          aria-controls="lunex-search-suggestions"
          aria-autocomplete="list"
          onChange={(event) => {
            setQuery(event.target.value);
            setActiveIndex(-1);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
        />

        <button type="submit" aria-label={t.search}>
          <svg
            viewBox="0 0 24 24"
            width="20"
            height="20"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-4-4" />
          </svg>

          <span>{t.search}</span>
        </button>
      </form>

      {showSuggestions && (
        <div
          className={styles.suggestions}
          id="lunex-search-suggestions"
          role="listbox"
          aria-label={labels.suggestions}
        >
          <div className={styles.suggestionsHeader}>
            <span>{labels.suggestions}</span>

            {suggestions.length > 0 && (
              <span className={styles.resultCount}>
                {suggestions.length}
              </span>
            )}
          </div>

          {suggestions.length > 0 ? (
            <>
              <div className={styles.suggestionsList}>
                {suggestions.map((product, index) => {
                  const translatedProduct = getProductTranslation(
                    product,
                    language
                  );

                  return (
                    <Link
                      key={product.id}
                      href={`/products/${product.slug}`}
                      className={`${styles.suggestion} ${
                        activeIndex === index ? styles.active : ""
                      }`}
                      role="option"
                      aria-selected={activeIndex === index}
                      onMouseEnter={() => setActiveIndex(index)}
                      onClick={() => setIsOpen(false)}
                    >
                      <div className={styles.productImage}>
                        {product.images[0]?.url ? (
                          <Image
                            src={product.images[0].url}
                            alt={
                              translatedProduct.name ||
                              product.images[0].alt
                            }
                            width={60}
                            height={60}
                            unoptimized
                          />
                        ) : (
                          <span className={styles.imagePlaceholder}>
                            L
                          </span>
                        )}
                      </div>

                      <div className={styles.productInfo}>
                        <span className={styles.productName}>
                          {translatedProduct.name}
                        </span>

                        {product.brand && (
                          <span className={styles.productBrand}>
                            {product.brand}
                          </span>
                        )}

                        <PriceDisplay
                          amount={product.price}
                          sourceCurrency={product.currency}
                          className={styles.productPrice}
                        />
                      </div>

                      <span className={styles.arrow} aria-hidden="true">
                        →
                      </span>
                    </Link>
                  );
                })}
              </div>

              <button
                type="button"
                className={styles.viewAll}
                onClick={() => {
                  const params = new URLSearchParams();

                  params.set("search", query.trim());

                  setIsOpen(false);
                  router.push(`/products?${params.toString()}`);
                }}
              >
                {labels.viewAll}
                <span aria-hidden="true">→</span>
              </button>
            </>
          ) : (
            <div className={styles.emptyState}>
              <span className={styles.emptyIcon}>⌕</span>
              <p>{labels.noResults}</p>
              <span>{labels.tryAnotherSearch}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
