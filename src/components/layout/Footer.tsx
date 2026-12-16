
"use client";

import { useTranslation } from "@/hooks/useTranslation";
import { useAppSelector } from "@/store/hooks";
import { selectStoreSettings } from "@/features/storeSettings/storeSettingsSlice";

import Link from "next/link";
import Logo from "./Logo";
import styles from "./Footer.module.css";

const DEFAULT_STORE_DESCRIPTION = "متجرك الإلكتروني لكل ما تحتاجه.";

export default function Footer() {
  const { t } = useTranslation();
  const storeSettings = useAppSelector(selectStoreSettings);

  const storeName = storeSettings.storeName.trim() || "LUNEX";

  const savedDescription = storeSettings.storeDescription.trim();

  const storeDescription =
    !savedDescription || savedDescription === DEFAULT_STORE_DESCRIPTION
      ? t.footerDescription
      : savedDescription;

  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        <div className={styles.brand}>
          <Logo />

          <p>{storeDescription}</p>

          {storeSettings.storeEmail && (
            <p>
              <a href={`mailto:${storeSettings.storeEmail}`}>
                {storeSettings.storeEmail}
              </a>
            </p>
          )}

          {storeSettings.storePhone && (
            <p>
              <a href={`tel:${storeSettings.storePhone}`}>
                {storeSettings.storePhone}
              </a>
            </p>
          )}

          {storeSettings.storeAddress && (
            <p>{storeSettings.storeAddress}</p>
          )}
        </div>

        <div className={styles.column}>
          <h3>{t.footerLinks}</h3>
          <Link href="/">{t.home}</Link>
          <Link href="/products">{t.allProducts}</Link>
          <Link href="/categories">{t.categories}</Link>
          <Link href="/account/login">{t.myAccount}</Link>
        </div>

        <div className={styles.column}>
          <h3>{t.customerService}</h3>
          <Link href="/contact">{t.contactUs}</Link>
          <Link href="/shipping">{t.shippingDelivery}</Link>
          <Link href="/returns">{t.returnsPolicy}</Link>
          <Link href="/faq">{t.faq}</Link>
        </div>

        <div className={styles.column}>
          <h3>{t.legal}</h3>
          <Link href="/privacy">{t.privacy}</Link>
          <Link href="/terms">{t.terms}</Link>
        </div>
      </div>

      <div className={styles.bottom}>
        <p>
          © 2026 {storeName}. {t.copyright}
        </p>
      </div>
    </footer>
  );
}
