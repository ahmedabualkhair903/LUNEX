
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  LayoutDashboard,
  Package,
  Tags,
  ShoppingCart,
  Users,
  ChartNoAxesCombined,
  Settings,
  Store,
  X,
  ShieldCheck,
} from "lucide-react";

import { useAppSelector } from "@/store/hooks";
import { selectStoreSettings } from "@/features/storeSettings/storeSettingsSlice";

import styles from "./AdminSidebar.module.css";

interface AdminSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const navigation = [
  {
    title: "الرئيسية",
    href: "/admin",
    icon: LayoutDashboard,
  },
  {
    title: "المنتجات",
    href: "/admin/products",
    icon: Package,
  },
  {
    title: "الأقسام",
    href: "/admin/categories",
    icon: Tags,
  },
  {
    title: "الطلبات",
    href: "/admin/orders",
    icon: ShoppingCart,
  },
  {
    title: "العملاء",
    href: "/admin/customers",
    icon: Users,
  },
  {
    title: "التقارير والتحليلات",
    href: "/admin/reports",
    icon: ChartNoAxesCombined,
  },
];

export default function AdminSidebar({
  isOpen,
  onClose,
}: AdminSidebarProps) {
  const pathname = usePathname();
  const { storeName } = useAppSelector(selectStoreSettings);

  return (
    <>
      <div
        className={`${styles.overlay} ${isOpen ? styles.overlayVisible : ""}`}
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        className={`${styles.sidebar} ${isOpen ? styles.sidebarOpen : ""}`}
      >
        <div className={styles.brand}>
          <div className={styles.logo}>
            <Store size={24} strokeWidth={2.2} />
          </div>

          <div>
            <h2>{storeName}</h2>
            <span>لوحة إدارة المتجر</span>
          </div>

          <button
            type="button"
            className={styles.closeButton}
            onClick={onClose}
            aria-label="إغلاق القائمة"
          >
            <X size={21} />
          </button>
        </div>

        <div className={styles.adminInfo}>
          <div className={styles.adminIcon}>
            <ShieldCheck size={23} />
          </div>

          <div>
            <strong>مدير المتجر</strong>
            <span>إدارة {storeName}</span>
          </div>
        </div>

        <div className={styles.navLabel}>القائمة الرئيسية</div>

        <nav className={styles.navigation}>
          {navigation.map((item) => {
            const Icon = item.icon;

            const isActive =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname === item.href ||
                  pathname.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={`${styles.navItem} ${
                  isActive ? styles.active : ""
                }`}
              >
                <Icon size={19} strokeWidth={1.9} />
                <span>{item.title}</span>
              </Link>
            );
          })}
        </nav>

        <div className={styles.bottom}>
          <div className={styles.navLabel}>أخرى</div>

          <Link
            href="/admin/settings"
            onClick={onClose}
            className={`${styles.navItem} ${
              pathname === "/admin/settings" ? styles.active : ""
            }`}
          >
            <Settings size={19} />
            <span>الإعدادات</span>
          </Link>

          <Link
            href="/"
            className={styles.storeLink}
            onClick={onClose}
          >
            <Store size={18} />
            <span>العودة إلى المتجر</span>
          </Link>

          <div className={styles.sidebarFooter}>
            <span>© 2026 {storeName}</span>
            <span>إدارة متجرك بسهولة</span>
          </div>
        </div>
      </aside>
    </>
  );
}
