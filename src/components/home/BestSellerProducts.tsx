
"use client";

import { getBestSellerProducts } from "@/lib/products";
import { selectProducts } from "@/features/products/productsSlice";
import { useAppSelector } from "@/store/hooks";
import { useTranslation } from "@/hooks/useTranslation";
import ProductSection from "./ProductSection";

export default function BestSellerProducts() {
  const allProducts = useAppSelector(selectProducts);
  const products = getBestSellerProducts(allProducts);
  const { t } = useTranslation();

  return (
    <ProductSection
      title={t.bestSellerProductsTitle}
      subtitle={t.bestSellerProductsSubtitle}
      products={products}
      viewAllHref="/products?bestSeller=true"
    />
  );
}
