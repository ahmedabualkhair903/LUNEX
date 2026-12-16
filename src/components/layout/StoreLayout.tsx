
import type { ReactNode } from "react";

import AnnouncementBar from "./AnnouncementBar";
import Header from "./Header";
import CategoriesNav from "./CategoriesNav";
import Footer from "./Footer";
import BackToTopButton from "./BackToTopButton/BackToTopButton";
import SmartShoppingAssistant from "@/components/home/SmartShoppingAssistant";

import styles from "./StoreLayout.module.css";

interface StoreLayoutProps {
  children: ReactNode;
}

export default function StoreLayout({
  children,
}: StoreLayoutProps) {
  return (
    <div className={styles.storeLayout}>
      <AnnouncementBar />

      <Header />

      <CategoriesNav />

      <div className={styles.main}>
        {children}
      </div>

      <Footer />

      <BackToTopButton />

      <SmartShoppingAssistant />
    </div>
  );
}
