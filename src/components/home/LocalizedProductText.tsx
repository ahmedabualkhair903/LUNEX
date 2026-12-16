"use client";

import type { Product } from "@/types/product";
import { getProductTranslation } from "@/data/productTranslations";
import { useTranslation } from "@/hooks/useTranslation";

interface LocalizedProductTextProps {
  product: Product;
  field: "name" | "description";
}

export default function LocalizedProductText({
  product,
  field,
}: LocalizedProductTextProps) {
  const { language } = useTranslation();
  return <>{getProductTranslation(product, language)[field]}</>;
}
