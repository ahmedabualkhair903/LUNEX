
"use client";

import { getFeaturedProducts } from "@/lib/products";
import { selectProducts } from "@/features/products/productsSlice";
import { useAppSelector } from "@/store/hooks";
import { useTranslation } from "@/hooks/useTranslation";
import ProductSection from "./ProductSection";

export default function FeaturedProducts() {
  const allProducts = useAppSelector(selectProducts);
  const products = getFeaturedProducts(allProducts);
  const { t } = useTranslation();

  return (
    <ProductSection
      title={t.featuredProductsTitle}
      subtitle={t.featuredProductsSubtitle}
      products={products}
      viewAllHref="/products?featured=true"
    />
  );
}
