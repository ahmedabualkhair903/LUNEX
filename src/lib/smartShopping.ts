
import type { Product, ProductColorId } from "@/types/product";

export type SmartShoppingSort =
  | "relevance"
  | "price-low"
  | "price-high"
  | "rating";

export interface SmartShoppingPreferences {
  categoryId?: string;
  maxPrice?: number;
  minRating?: number;
  preferredColors?: ProductColorId[];
  brand?: string;
  keywords?: string;
  sortBy?: SmartShoppingSort;
}

export type RecommendationReason =
  | "category-match"
  | "within-budget"
  | "color-match"
  | "brand-match"
  | "keyword-match"
  | "high-rating"
  | "popular";

export interface ProductRecommendation {
  product: Product;
  score: number;
  reasons: RecommendationReason[];
}

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .trim();
}

function getProductSearchText(product: Product): string {
  const specifications = (product.specifications ?? [])
    .flatMap((specification) => [
      specification.name,
      specification.value,
    ])
    .join(" ");

  const variants = (product.variants ?? [])
    .flatMap((variant) => [
      variant.name,
      variant.value,
    ])
    .join(" ");

  return normalizeText(
    [
      product.name,
      product.description,
      product.brand ?? "",
      specifications,
      variants,
    ].join(" ")
  );
}

function getKeywordMatch(
  product: Product,
  keywords: string
): number {
  const tokens = normalizeText(keywords)
    .split(/\s+/)
    .filter((token) => token.length > 0);

  if (tokens.length === 0) return 0;

  const searchText = getProductSearchText(product);

  const matchedTokens = tokens.filter((token) =>
    searchText.includes(token)
  );

  return matchedTokens.length / tokens.length;
}

function getRecommendationScore(
  product: Product,
  preferences: SmartShoppingPreferences
): ProductRecommendation {
  let score = 0;
  let maxScore = 0;

  const reasons: RecommendationReason[] = [];

  // Category match
  if (preferences.categoryId) {
    maxScore += 25;

    if (product.categoryId === preferences.categoryId) {
      score += 25;
      reasons.push("category-match");
    }
  }

  // Budget match
  if (
    preferences.maxPrice !== undefined &&
    Number.isFinite(preferences.maxPrice) &&
    preferences.maxPrice > 0
  ) {
    maxScore += 15;

    if (product.price <= preferences.maxPrice) {
      score += 15;
      reasons.push("within-budget");
    }
  }

  // Preferred colors
  if (preferences.preferredColors?.length) {
    maxScore += 15;

    const availableColors = product.availableColors ?? [];

    const hasMatchingColor = preferences.preferredColors.some(
      (color) => availableColors.includes(color)
    );

    if (hasMatchingColor) {
      score += 15;
      reasons.push("color-match");
    }
  }

  // Brand match
  if (preferences.brand?.trim()) {
    maxScore += 10;

    const requestedBrand = normalizeText(preferences.brand);
    const productBrand = normalizeText(product.brand ?? "");

    if (
      productBrand &&
      productBrand.includes(requestedBrand)
    ) {
      score += 10;
      reasons.push("brand-match");
    }
  }

  // Keyword match
  if (preferences.keywords?.trim()) {
    maxScore += 25;

    const keywordMatch = getKeywordMatch(
      product,
      preferences.keywords
    );

    score += keywordMatch * 25;

    if (keywordMatch > 0) {
      reasons.push("keyword-match");
    }
  }

  // Product rating
  maxScore += 10;

  const ratingScore = Math.max(
    0,
    Math.min(product.rating, 5)
  );

  score += (ratingScore / 5) * 10;

  if (product.rating >= 4.5) {
    reasons.push("high-rating");
  }

  // Popular products
  if (
    product.isBestSeller ||
    product.isFeatured ||
    product.reviewsCount >= 20
  ) {
    reasons.push("popular");
  }

  const percentage =
    maxScore > 0
      ? Math.round((score / maxScore) * 100)
      : 0;

  return {
    product,
    score: percentage,
    reasons,
  };
}

export function getSmartShoppingRecommendations(
  products: Product[],
  preferences: SmartShoppingPreferences,
  limit = 3
): ProductRecommendation[] {
  const eligibleProducts = products.filter((product) => {
    // Exclude unavailable products
    if (!product.isAvailable || product.stock <= 0) {
      return false;
    }

    // Category filter
    if (
      preferences.categoryId &&
      product.categoryId !== preferences.categoryId
    ) {
      return false;
    }

    // Budget filter
    if (
      preferences.maxPrice !== undefined &&
      Number.isFinite(preferences.maxPrice) &&
      preferences.maxPrice > 0 &&
      product.price > preferences.maxPrice
    ) {
      return false;
    }

    // Minimum rating filter
    if (
      preferences.minRating !== undefined &&
      product.rating < preferences.minRating
    ) {
      return false;
    }

    return true;
  });

  const recommendations = eligibleProducts.map((product) =>
    getRecommendationScore(product, preferences)
  );

  const sortBy = preferences.sortBy ?? "relevance";

  recommendations.sort((a, b) => {
    switch (sortBy) {
      case "price-low":
        return (
          a.product.price - b.product.price ||
          b.score - a.score
        );

      case "price-high":
        return (
          b.product.price - a.product.price ||
          b.score - a.score
        );

      case "rating":
        return (
          b.product.rating - a.product.rating ||
          b.score - a.score
        );

      case "relevance":
      default:
        return (
          b.score - a.score ||
          b.product.rating - a.product.rating ||
          a.product.price - b.product.price
        );
    }
  });

  return recommendations.slice(
    0,
    Math.max(0, Math.floor(limit))
  );
}
