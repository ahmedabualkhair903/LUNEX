
import { products as initialProducts } from "@/data/products";
import { categories } from "@/data/categories";
import { getProductSearchText } from "@/data/productTranslations";
import { hasConfirmedDisplayedColor } from "@/data/productColors";
import type { Product, ProductColorId } from "@/types/product";

export interface ProductFilters {
  search?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  rating?: number;
  sort?: string;
  color?: ProductColorId;
  featured?: boolean;
  bestSeller?: boolean;
}

export function getAllProducts(source: Product[] = initialProducts) {
  return source;
}

export function getProductById(
  id: string,
  source: Product[] = initialProducts
) {
  return source.find((product) => product.id === id);
}

export function getProductBySlug(
  slug: string,
  source: Product[] = initialProducts
) {
  return source.find((product) => product.slug === slug);
}

export function getProductsByCategory(
  categoryId: string,
  source: Product[] = initialProducts
) {
  return source.filter((product) => product.categoryId === categoryId);
}

export function getFeaturedProducts(source: Product[] = initialProducts) {
  return source.filter(
    (product) => product.isFeatured && product.isAvailable
  );
}

export function getBestSellerProducts(source: Product[] = initialProducts) {
  return source.filter(
    (product) => product.isBestSeller && product.isAvailable
  );
}

export function getNewArrivals(source: Product[] = initialProducts) {
  return source.filter(
    (product) => product.isNewArrival && product.isAvailable
  );
}

export function searchProducts(
  query: string,
  source: Product[] = initialProducts
) {
  const normalizedQuery = query.trim().toLowerCase();

  if (!normalizedQuery) {
    return getAllProducts(source);
  }

  return source.filter((product) => {
    const searchableText = [
      getProductSearchText(product),
      product.brand ?? "",
    ]
      .join(" ")
      .toLowerCase();

    return searchableText.includes(normalizedQuery);
  });
}

export function filterProducts(
  filters: ProductFilters,
  source: Product[] = initialProducts
) {
  const categoryId = filters.category
    ? categories.find(
        (category) => category.slug === filters.category
      )?.id ?? filters.category
    : undefined;

  const filteredProducts = source.filter((product) => {
    const normalizedSearch = filters.search?.trim().toLowerCase();

    if (normalizedSearch) {
      const searchableText = [
        getProductSearchText(product),
        product.brand ?? "",
      ]
        .join(" ")
        .toLowerCase();

      if (!searchableText.includes(normalizedSearch)) {
        return false;
      }
    }

    if (categoryId && product.categoryId !== categoryId) {
      return false;
    }

    if (filters.featured && !product.isFeatured) {
      return false;
    }

    if (filters.bestSeller && !product.isBestSeller) {
      return false;
    }

    if (
      categoryId === "cat-1" &&
      filters.color &&
      !hasConfirmedDisplayedColor(product, filters.color)
    ) {
      return false;
    }

    if (
      filters.minPrice !== undefined &&
      product.price < filters.minPrice
    ) {
      return false;
    }

    if (
      filters.maxPrice !== undefined &&
      product.price > filters.maxPrice
    ) {
      return false;
    }

    if (
      filters.rating !== undefined &&
      product.rating < filters.rating
    ) {
      return false;
    }

    return true;
  });

  switch (filters.sort) {
    case "price-asc":
      filteredProducts.sort((a, b) => a.price - b.price);
      break;

    case "price-desc":
      filteredProducts.sort((a, b) => b.price - a.price);
      break;

    case "rating":
      filteredProducts.sort((a, b) => b.rating - a.rating);
      break;

    case "newest":
      filteredProducts.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() -
          new Date(a.createdAt).getTime()
      );
      break;

    default:
      break;
  }

  return filteredProducts;
}
