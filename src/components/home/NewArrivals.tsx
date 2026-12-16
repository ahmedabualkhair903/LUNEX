
"use client";

import { getNewArrivals } from "@/lib/products";
import { selectProducts } from "@/features/products/productsSlice";
import { useAppSelector } from "@/store/hooks";
import { useTranslation } from "@/hooks/useTranslation";
import ProductSection from "./ProductSection";

export default function NewArrivals() {
  const allProducts = useAppSelector(selectProducts);
  const products = getNewArrivals(allProducts);
  const { t } = useTranslation();

  return (
    <ProductSection
      title={t.newArrivalsTitle}
      subtitle={t.newArrivalsSubtitle}
      products={products}
      viewAllHref="/products?sort=newest"
    />
  );
}
