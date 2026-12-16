
"use client";

import { useMemo, useSyncExternalStore } from "react";
import { notFound, useParams } from "next/navigation";

import { selectCategories } from "@/features/categories/categoriesSlice";
import { selectProducts } from "@/features/products/productsSlice";

import { useAppSelector } from "@/store/hooks";

import CategoryProductsContent from "./CategoryProductsContent";

const subscribe = () => () => {};

const getSnapshot = () => true;
const getServerSnapshot = () => false;

export default function CategoryPage() {
  const params = useParams<{ slug: string }>();
  const slug = params.slug;

  const categories = useAppSelector(selectCategories);
  const products = useAppSelector(selectProducts);

  const isReady = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );

  const category = useMemo(
    () => categories.find((item) => item.slug === slug),
    [categories, slug]
  );

  const categoryProducts = useMemo(() => {
    if (!category) return [];

    return products.filter(
      (product) =>
        product.categoryId === category.id &&
        product.isAvailable &&
        product.stock > 0
    );
  }, [products, category]);

  if (!category) {
    if (!isReady) return null;

    notFound();
  }

  return (
    <CategoryProductsContent
      slug={category.slug}
      products={categoryProducts}
    />
  );
}
