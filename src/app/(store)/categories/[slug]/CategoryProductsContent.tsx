
"use client";

import Link from "next/link";
import { useState } from "react";

import { getCategoryTranslation } from "@/data/categories";
import {
  getConfirmedDisplayedColors,
  hasConfirmedDisplayedColor,
} from "@/data/productColors";
import { useTranslation } from "@/hooks/useTranslation";
import type { Product, ProductColorId } from "@/types/product";
import type { LanguageCode } from "@/types/locale";

import ProductCard from "@/components/home/ProductCard";
import ProductColorFilter from "@/components/home/ProductColorFilter";

import styles from "./CategoryProducts.module.css";

interface CategoryProductsContentProps {
  slug: string;
  products: Product[];
}

const pageLabels: Record<
  LanguageCode,
  {
    home: string;
    categories: string;
    eyebrow: string;
    product: string;
    products: string;
    emptyTitle: string;
    emptyDescription: string;
    browseProducts: string;
  }
> = {
  ar: {
    home: "الرئيسية",
    categories: "الأقسام",
    eyebrow: "تسوق حسب القسم",
    product: "منتج",
    products: "منتجات",
    emptyTitle: "لا توجد منتجات حاليًا",
    emptyDescription: "نعمل على إضافة منتجات جديدة لهذا القسم.",
    browseProducts: "تصفح جميع المنتجات",
  },
  en: {
    home: "Home",
    categories: "Categories",
    eyebrow: "Shop by Category",
    product: "Product",
    products: "Products",
    emptyTitle: "No Products Available",
    emptyDescription: "We're working on adding new products to this category.",
    browseProducts: "Browse All Products",
  },
  fr: {
    home: "Accueil",
    categories: "Catégories",
    eyebrow: "Acheter par catégorie",
    product: "Produit",
    products: "Produits",
    emptyTitle: "Aucun produit disponible",
    emptyDescription: "Nous travaillons à ajouter de nouveaux produits à cette catégorie.",
    browseProducts: "Voir tous les produits",
  },
  es: {
    home: "Inicio",
    categories: "Categorías",
    eyebrow: "Comprar por categoría",
    product: "Producto",
    products: "Productos",
    emptyTitle: "No hay productos disponibles",
    emptyDescription: "Estamos trabajando para añadir nuevos productos a esta categoría.",
    browseProducts: "Ver todos los productos",
  },
  de: {
    home: "Startseite",
    categories: "Kategorien",
    eyebrow: "Nach Kategorie einkaufen",
    product: "Produkt",
    products: "Produkte",
    emptyTitle: "Keine Produkte verfügbar",
    emptyDescription: "Wir arbeiten daran, neue Produkte zu dieser Kategorie hinzuzufügen.",
    browseProducts: "Alle Produkte ansehen",
  },
  tr: {
    home: "Ana Sayfa",
    categories: "Kategoriler",
    eyebrow: "Kategoriye göre alışveriş",
    product: "Ürün",
    products: "Ürün",
    emptyTitle: "Şu anda ürün bulunmuyor",
    emptyDescription: "Bu kategoriye yeni ürünler eklemek için çalışıyoruz.",
    browseProducts: "Tüm ürünleri görüntüle",
  },
  zh: {
    home: "首页",
    categories: "分类",
    eyebrow: "按分类购物",
    product: "件商品",
    products: "件商品",
    emptyTitle: "暂无商品",
    emptyDescription: "我们正在为此分类添加新商品。",
    browseProducts: "浏览所有商品",
  },
  ja: {
    home: "ホーム",
    categories: "カテゴリー",
    eyebrow: "カテゴリーから探す",
    product: "点の商品",
    products: "点の商品",
    emptyTitle: "現在商品がありません",
    emptyDescription: "このカテゴリーに新しい商品を追加しています。",
    browseProducts: "すべての商品を見る",
  },
  pt: {
    home: "Início",
    categories: "Categorias",
    eyebrow: "Comprar por categoria",
    product: "Produto",
    products: "Produtos",
    emptyTitle: "Nenhum produto disponível",
    emptyDescription: "Estamos trabalhando para adicionar novos produtos a esta categoria.",
    browseProducts: "Ver todos os produtos",
  },
};

export default function CategoryProductsContent({
  slug,
  products,
}: CategoryProductsContentProps) {
  const { language } = useTranslation();
  const [selectedColor, setSelectedColor] =
    useState<ProductColorId | null>(null);
  const isClothingCategory = slug === "clothing";
  const visibleProducts =
    isClothingCategory && selectedColor
      ? products.filter((product) =>
          hasConfirmedDisplayedColor(product, selectedColor)
        )
      : products;
  const clothingColors = isClothingCategory
    ? getConfirmedDisplayedColors(products)
    : [];

  const labels = pageLabels[language];
  const category = getCategoryTranslation(slug, language);

  const countLabel =
    visibleProducts.length === 1 ? labels.product : labels.products;

  const arrow = language === "ar" ? "←" : "→";

  return (
    <main className={styles.page}>
      <div className={styles.breadcrumb}>
        <Link href="/">{labels.home}</Link>
        <span>/</span>
        <Link href="/categories">{labels.categories}</Link>
        <span>/</span>
        <span>{category.name}</span>
      </div>

      <header className={styles.header}>
        <span className={styles.eyebrow}>
          {labels.eyebrow}
        </span>

        <h1>{category.name}</h1>

        <p>{category.description}</p>

        <span className={styles.count}>
          {visibleProducts.length} {countLabel}
        </span>
      </header>

      {isClothingCategory && (
        <ProductColorFilter
          selectedColor={selectedColor}
          colors={clothingColors}
          onChange={setSelectedColor}
        />
      )}

      {visibleProducts.length > 0 ? (
        <div className={styles.grid}>
          {visibleProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
            />
          ))}
        </div>
      ) : (
        <div className={styles.empty}>
          <h2>{labels.emptyTitle}</h2>

          <p>{labels.emptyDescription}</p>

          <Link href="/products">
            {labels.browseProducts} {arrow}
          </Link>
        </div>
      )}
    </main>
  );
}
