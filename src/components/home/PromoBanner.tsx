
"use client";

import Link from "next/link";
import styles from "./PromoBanner.module.css";
import { useTranslation } from "@/hooks/useTranslation";

export default function PromoBanner() {
  const { t } = useTranslation();
  return (
    <section className={styles.banner}>
      <div className={styles.content}>
        <span className={styles.eyebrow}>
          {t.promoEyebrow}
        </span>

        <h2>
          {t.promoTitleLine1}
          <br />
          {t.promoTitleLine2}
        </h2>

        <p>
          {t.promoDescription}
        </p>

        <Link href="/products" className={styles.button}>
          {t.discoverOffers}
        </Link>
      </div>

      <div className={styles.decoration}>
        <span>%</span>
      </div>
    </section>
  );
}
