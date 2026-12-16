
import CategorySection from "./CategorySection";
import ClothingProductsSection from "./ClothingProductsSection";
import FeaturedProducts from "./FeaturedProducts";
import PromoBanner from "./PromoBanner";
import BestSellerProducts from "./BestSellerProducts";
import NewArrivals from "./NewArrivals";

import styles from "./HomePage.module.css";

export default function HomePage() {
  return (
    <main className={styles.homePage}>
      <CategorySection />
      <ClothingProductsSection />
      <FeaturedProducts />
      <PromoBanner />
      <BestSellerProducts />
      <NewArrivals />
    </main>
  );
}
