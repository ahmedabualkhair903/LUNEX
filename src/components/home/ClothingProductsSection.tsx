
"use client";

import { useMemo, useState } from "react";
import { getCategoryTranslation } from "@/data/categories";
import {
  getConfirmedDisplayedColors,
  hasConfirmedDisplayedColor,
} from "@/data/productColors";
import { getProductsByCategory } from "@/lib/products";
import { selectProducts } from "@/features/products/productsSlice";
import { useAppSelector } from "@/store/hooks";
import type { ProductColorId } from "@/types/product";
import { useTranslation } from "@/hooks/useTranslation";
import ProductColorFilter from "./ProductColorFilter";
import ProductSection from "./ProductSection";

export default function ClothingProductsSection() {
  const [selectedColor, setSelectedColor] =
    useState<ProductColorId | null>(null);

  const allProducts = useAppSelector(selectProducts);
  const { language } = useTranslation();
  const category = getCategoryTranslation("clothing", language);

  const clothingProducts = useMemo(
    () => getProductsByCategory("cat-1", allProducts),
    [allProducts]
  );

  const clothingColors = useMemo(
    () => getConfirmedDisplayedColors(clothingProducts),
    [clothingProducts]
  );

  const filteredProducts = useMemo(
    () =>
      selectedColor
        ? clothingProducts.filter((product) =>
            hasConfirmedDisplayedColor(product, selectedColor)
          )
        : clothingProducts,
    [clothingProducts, selectedColor]
  );

  return (
    <ProductSection
      title={category.name}
      subtitle={category.description}
      products={filteredProducts}
      viewAllHref="/categories/clothing"
      filterContent={
        <ProductColorFilter
          selectedColor={selectedColor}
          colors={clothingColors}
          onChange={setSelectedColor}
        />
      }
    />
  );
}
