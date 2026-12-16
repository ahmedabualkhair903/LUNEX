
"use client";

import Image from "next/image";
import Link from "next/link";

import { getCategoryTranslation } from "@/data/categories";

import { selectCategories } from "@/features/categories/categoriesSlice";
import { selectProducts } from "@/features/products/productsSlice";
import { useAppSelector } from "@/store/hooks";

import {
  getBestSellerProducts,
  getNewArrivals,
} from "@/lib/products";

import ProductCard from "@/components/home/ProductCard";
import { useTranslation } from "@/hooks/useTranslation";

import styles from "./CategoriesPage.module.css";

const pageLabels = {
  ar: {
    eyebrow: "اكتشف عالم LUNEX",
    title: "كل ما تبحث عنه، في مكان واحد",
    description:
      "اكتشف مجموعة متنوعة من المنتجات المختارة بعناية، وتصفح أقسامنا للعثور على ما يناسب أسلوب حياتك.",
    shopNow: "ابدأ التسوق",
    explore: "استكشف الأقسام",
    categoriesLabel: "أقسام متنوعة",
    categoryCount: "منتج متاح",
    sectionEyebrow: "تصفح المتجر",
    categoriesTitle: "اكتشف أقسامنا",
    categoriesDescription: "اختر القسم المناسب لك واكتشف مجموعتنا.",
    bestSellerEyebrow: "اختيارات العملاء",
    bestSellerTitle: "الأكثر مبيعًا",
    bestSellerDescription: "منتجات نالت إعجاب عملائنا.",
    newArrivalsEyebrow: "أحدث الإضافات",
    newArrivalsTitle: "وصل حديثًا",
    newArrivalsDescription: "اكتشف أحدث المنتجات في متجرنا.",
    viewAll: "عرض الكل",
  },

  en: {
    eyebrow: "Discover LUNEX",
    title: "Everything You Need, All in One Place",
    description:
      "Explore a diverse collection of carefully selected products and discover what fits your lifestyle.",
    shopNow: "Start Shopping",
    explore: "Explore Categories",
    categoriesLabel: "Categories",
    categoryCount: "available products",
    sectionEyebrow: "Explore the Store",
    categoriesTitle: "Explore Our Categories",
    categoriesDescription: "Choose a category and discover our collection.",
    bestSellerEyebrow: "Customer Favorites",
    bestSellerTitle: "Best Sellers",
    bestSellerDescription: "Products loved by our customers.",
    newArrivalsEyebrow: "Fresh Arrivals",
    newArrivalsTitle: "New Arrivals",
    newArrivalsDescription: "Discover the latest products in our store.",
    viewAll: "View All",
  },

  fr: {
    eyebrow: "Découvrez LUNEX",
    title: "Tout ce dont vous avez besoin, au même endroit",
    description:
      "Explorez une collection variée de produits soigneusement sélectionnés pour votre style de vie.",
    shopNow: "Commencer",
    explore: "Explorer les catégories",
    categoriesLabel: "Catégories",
    categoryCount: "produits disponibles",
    sectionEyebrow: "Explorez la boutique",
    categoriesTitle: "Explorez nos catégories",
    categoriesDescription: "Choisissez une catégorie et découvrez notre collection.",
    bestSellerEyebrow: "Favoris des clients",
    bestSellerTitle: "Meilleures ventes",
    bestSellerDescription: "Les produits préférés de nos clients.",
    newArrivalsEyebrow: "Nouveautés",
    newArrivalsTitle: "Nouveaux produits",
    newArrivalsDescription: "Découvrez les derniers produits de notre boutique.",
    viewAll: "Tout voir",
  },

  es: {
    eyebrow: "Descubre LUNEX",
    title: "Todo lo que necesitas en un solo lugar",
    description:
      "Explora una colección variada de productos seleccionados cuidadosamente para tu estilo de vida.",
    shopNow: "Comprar ahora",
    explore: "Explorar categorías",
    categoriesLabel: "Categorías",
    categoryCount: "productos disponibles",
    sectionEyebrow: "Explora la tienda",
    categoriesTitle: "Descubre nuestras categorías",
    categoriesDescription: "Elige una categoría y descubre nuestra colección.",
    bestSellerEyebrow: "Favoritos de los clientes",
    bestSellerTitle: "Más vendidos",
    bestSellerDescription: "Productos que encantan a nuestros clientes.",
    newArrivalsEyebrow: "Recién llegados",
    newArrivalsTitle: "Novedades",
    newArrivalsDescription: "Descubre los últimos productos de nuestra tienda.",
    viewAll: "Ver todos",
  },

  de: {
    eyebrow: "Entdecke LUNEX",
    title: "Alles, was du brauchst, an einem Ort",
    description:
      "Entdecke eine vielfältige Auswahl sorgfältig ausgewählter Produkte für deinen Alltag.",
    shopNow: "Jetzt einkaufen",
    explore: "Kategorien entdecken",
    categoriesLabel: "Kategorien",
    categoryCount: "verfügbare Produkte",
    sectionEyebrow: "Shop entdecken",
    categoriesTitle: "Unsere Kategorien entdecken",
    categoriesDescription: "Wähle eine Kategorie und entdecke unsere Auswahl.",
    bestSellerEyebrow: "Kundenfavoriten",
    bestSellerTitle: "Bestseller",
    bestSellerDescription: "Produkte, die unsere Kunden lieben.",
    newArrivalsEyebrow: "Neu eingetroffen",
    newArrivalsTitle: "Neuheiten",
    newArrivalsDescription: "Entdecke die neuesten Produkte in unserem Shop.",
    viewAll: "Alle ansehen",
  },

  tr: {
    eyebrow: "LUNEX'i keşfedin",
    title: "İhtiyacınız olan her şey tek bir yerde",
    description:
      "Yaşam tarzınıza uygun, özenle seçilmiş ürünlerden oluşan koleksiyonumuzu keşfedin.",
    shopNow: "Alışverişe başla",
    explore: "Kategorileri keşfet",
    categoriesLabel: "Kategoriler",
    categoryCount: "mevcut ürün",
    sectionEyebrow: "Mağazayı keşfet",
    categoriesTitle: "Kategorilerimizi keşfedin",
    categoriesDescription: "Bir kategori seçin ve koleksiyonumuzu keşfedin.",
    bestSellerEyebrow: "Müşteri favorileri",
    bestSellerTitle: "Çok satanlar",
    bestSellerDescription: "Müşterilerimizin sevdiği ürünler.",
    newArrivalsEyebrow: "Yeni gelenler",
    newArrivalsTitle: "Yeni ürünler",
    newArrivalsDescription: "Mağazamızdaki en yeni ürünleri keşfedin.",
    viewAll: "Tümünü gör",
  },

  zh: {
    eyebrow: "探索 LUNEX",
    title: "您需要的一切，尽在一处",
    description:
      "探索我们精心挑选的多样化商品，找到适合您生活方式的产品。",
    shopNow: "立即购物",
    explore: "探索分类",
    categoriesLabel: "商品分类",
    categoryCount: "件可购买商品",
    sectionEyebrow: "探索商店",
    categoriesTitle: "探索我们的分类",
    categoriesDescription: "选择一个分类，发现我们的商品。",
    bestSellerEyebrow: "顾客喜爱",
    bestSellerTitle: "畅销商品",
    bestSellerDescription: "深受顾客喜爱的商品。",
    newArrivalsEyebrow: "最新上架",
    newArrivalsTitle: "新品上市",
    newArrivalsDescription: "发现商店中的最新商品。",
    viewAll: "查看全部",
  },

  ja: {
    eyebrow: "LUNEXを探索",
    title: "必要なものがすべてここに",
    description:
      "厳選された多彩な商品をチェックして、あなたのライフスタイルに合うアイテムを見つけましょう。",
    shopNow: "今すぐ購入",
    explore: "カテゴリーを見る",
    categoriesLabel: "カテゴリー",
    categoryCount: "点の商品",
    sectionEyebrow: "ストアを探索",
    categoriesTitle: "カテゴリーから探す",
    categoriesDescription: "カテゴリーを選んで商品をご覧ください。",
    bestSellerEyebrow: "お客様のお気に入り",
    bestSellerTitle: "人気商品",
    bestSellerDescription: "お客様に人気の商品をご紹介します。",
    newArrivalsEyebrow: "新着商品",
    newArrivalsTitle: "新着アイテム",
    newArrivalsDescription: "ストアに追加された最新商品をご覧ください。",
    viewAll: "すべて見る",
  },

  pt: {
    eyebrow: "Descubra a LUNEX",
    title: "Tudo o que você precisa em um só lugar",
    description:
      "Explore uma coleção diversificada de produtos cuidadosamente selecionados para o seu estilo de vida.",
    shopNow: "Começar a comprar",
    explore: "Explorar categorias",
    categoriesLabel: "Categorias",
    categoryCount: "produtos disponíveis",
    sectionEyebrow: "Explore a loja",
    categoriesTitle: "Explore nossas categorias",
    categoriesDescription: "Escolha uma categoria e descubra nossa coleção.",
    bestSellerEyebrow: "Favoritos dos clientes",
    bestSellerTitle: "Mais vendidos",
    bestSellerDescription: "Produtos adorados pelos nossos clientes.",
    newArrivalsEyebrow: "Novidades",
    newArrivalsTitle: "Chegaram agora",
    newArrivalsDescription: "Descubra os produtos mais recentes da nossa loja.",
    viewAll: "Ver todos",
  },
};

export default function CategoriesPage() {
  const { language } = useTranslation();

  const categories = useAppSelector(selectCategories);
  const products = useAppSelector(selectProducts);

  const labels = pageLabels[language];
  const isArabic = language === "ar";

  const bestSellers = getBestSellerProducts(products)
    .filter((product) => product.isAvailable)
    .slice(0, 4);

  const newArrivals = getNewArrivals(products)
    .filter((product) => product.isAvailable)
    .slice(0, 4);

  return (
    <main
      className={styles.page}
      dir={isArabic ? "rtl" : "ltr"}
    >
      <section className={styles.hero}>
        <div className={styles.heroContent}>
          <span className={styles.heroEyebrow}>
            <span className={styles.eyebrowDot} />
            {labels.eyebrow}
          </span>

          <h1>{labels.title}</h1>

          <p>{labels.description}</p>

          <div className={styles.heroActions}>
            <Link href="/products" className={styles.primaryButton}>
              {labels.shopNow}
              <span aria-hidden="true">{isArabic ? "←" : "→"}</span>
            </Link>

            <a href="#categories" className={styles.secondaryButton}>
              {labels.explore}
            </a>
          </div>
        </div>

        <div className={styles.heroVisual} aria-hidden="true">
          <div className={styles.heroCircle}>
            <span className={styles.heroBrand}>LUNEX</span>
            <span className={styles.heroBrandLine} />
            <span className={styles.heroBrandCaption}>
              DISCOVER MORE
            </span>
          </div>

          <span className={styles.heroDecorationOne} />
          <span className={styles.heroDecorationTwo} />
        </div>

        <div className={styles.heroFooter}>
          <span className={styles.heroFooterNumber}>
            {String(categories.length).padStart(2, "0")}
          </span>
          <span>{labels.categoriesLabel}</span>
        </div>
      </section>

      <section className={styles.categoriesSection} id="categories">
        <div className={styles.sectionHeader}>
          <div>
            <span className={styles.sectionEyebrow}>
              {labels.sectionEyebrow}
            </span>

            <h2>{labels.categoriesTitle}</h2>

            <p>{labels.categoriesDescription}</p>
          </div>
        </div>

        <div className={styles.categoriesGrid}>
          {categories.map((category, index) => {
            const savedTranslation = getCategoryTranslation(
              category.slug,
              language
            );

            const translatedCategory =
              language === "ar"
                ? {
                    name: category.name,
                    description: category.description,
                  }
                : savedTranslation ?? {
                    name: category.name,
                    description: category.description,
                  };

            const availableCount = products.filter(
              (product) =>
                product.categoryId === category.id &&
                product.isAvailable &&
                product.stock > 0
            ).length;

            return (
              <Link
                key={category.id}
                href={`/categories/${category.slug}`}
                className={styles.categoryCard}
              >
                <Image
                  src={category.image}
                  alt={translatedCategory.name}
                  fill
                  sizes="(max-width: 600px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className={styles.categoryImage}
                />

                <div className={styles.categoryOverlay} />

                <span className={styles.categoryNumber}>
                  {String(index + 1).padStart(2, "0")}
                </span>

                <div className={styles.categoryContent}>
                  <h3>{translatedCategory.name}</h3>

                  <p>{translatedCategory.description}</p>

                  <div className={styles.categoryFooter}>
                    <span className={styles.categoryCount}>
                      {availableCount} {labels.categoryCount}
                    </span>

                    <span className={styles.categoryArrow}>
                      {isArabic ? "←" : "→"}
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {bestSellers.length > 0 && (
        <section className={styles.productsSection}>
          <div className={styles.sectionHeader}>
            <div>
              <span className={styles.sectionEyebrow}>
                {labels.bestSellerEyebrow}
              </span>

              <h2>{labels.bestSellerTitle}</h2>

              <p>{labels.bestSellerDescription}</p>
            </div>

            <Link href="/products?bestSeller=true" className={styles.viewAll}>
              {labels.viewAll}
              <span>{isArabic ? "←" : "→"}</span>
            </Link>
          </div>

          <div className={styles.productsGrid}>
            {bestSellers.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

      {newArrivals.length > 0 && (
        <section className={styles.productsSection}>
          <div className={styles.sectionHeader}>
            <div>
              <span className={styles.sectionEyebrow}>
                {labels.newArrivalsEyebrow}
              </span>

              <h2>{labels.newArrivalsTitle}</h2>

              <p>{labels.newArrivalsDescription}</p>
            </div>

            <Link href="/products?sort=newest" className={styles.viewAll}>
              {labels.viewAll}
              <span>{isArabic ? "←" : "→"}</span>
            </Link>
          </div>

          <div className={styles.productsGrid}>
            {newArrivals.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
