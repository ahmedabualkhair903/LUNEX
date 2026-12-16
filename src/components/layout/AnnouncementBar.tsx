"use client";

import { useTranslation } from "@/hooks/useTranslation";
import styles from "./AnnouncementBar.module.css";

export default function AnnouncementBar() {
  const { t } = useTranslation();

  return (
    <div className={styles.announcement}>
      {t.announcement}
    </div>
  );
}
