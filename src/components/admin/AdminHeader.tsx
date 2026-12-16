
"use client";

import { useSyncExternalStore } from "react";
import { Menu, CalendarDays } from "lucide-react";

import styles from "./AdminHeader.module.css";

interface AdminHeaderProps {
  onMenuClick: () => void;
}

function subscribe() {
  return () => {};
}

function getToday() {
  return new Intl.DateTimeFormat("ar-EG", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Africa/Cairo",
  }).format(new Date());
}

function getServerToday() {
  return "...";
}

export default function AdminHeader({
  onMenuClick,
}: AdminHeaderProps) {
  const today = useSyncExternalStore(
    subscribe,
    getToday,
    getServerToday
  );

  return (
    <header className={styles.header}>
      <div className={styles.right}>
        <button
          type="button"
          className={styles.menuButton}
          onClick={onMenuClick}
          aria-label="فتح القائمة"
        >
          <Menu size={23} />
        </button>

        <div className={styles.heading}>
          <h1>لوحة التحكم</h1>
          <p>مرحبًا بك في إدارة متجر LUNEX</p>
        </div>
      </div>

      <div className={styles.left}>
        <div className={styles.date}>
          <CalendarDays size={17} />
          <span>{today}</span>
        </div>

        <div className={styles.profile}>
          <div className={styles.avatar}>م</div>

          <div className={styles.profileInfo}>
            <strong>مدير المتجر</strong>
            <span>المسؤول</span>
          </div>
        </div>
      </div>
    </header>
  );
}
