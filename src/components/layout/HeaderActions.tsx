
"use client";

import Link from "next/link";
import {
  Package,
  UserRound,
  LayoutDashboard,
} from "lucide-react";

import CartIndicator from "./CartIndicator";
import StoreIndicators from "./StoreIndicators";
import LocaleSwitcher from "@/components/home/LocaleSwitcher";

import { useAppSelector } from "@/store/hooks";
import {
  selectIsAuthenticated,
  selectCurrentUser,
} from "@/features/auth/authSlice";
import { useTranslation } from "@/hooks/useTranslation";

import styles from "./HeaderActions.module.css";

const ADMIN_EMAIL = "ahmedabualkhair903@gmail.com";

export default function HeaderActions() {
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const currentUser = useAppSelector(selectCurrentUser);

  const isAdmin =
    isAuthenticated &&
    currentUser?.email?.trim().toLowerCase() === ADMIN_EMAIL;

  const { t } = useTranslation();

  return (
    <nav className={styles.actions} aria-label={t.account}>
      {/* حسابي */}
      <Link
        href={isAuthenticated ? "/account/profile" : "/account/login"}
        className={styles.action}
      >
        <UserRound size={19} strokeWidth={1.8} />
        <span>{isAuthenticated ? t.myAccount : t.login}</span>
      </Link>

      {/* طلباتي */}
      <Link href="/orders" className={styles.action}>
        <Package size={19} strokeWidth={1.8} />
        <span>{t.myOrders}</span>
      </Link>

      {/* المفضلة */}
      <StoreIndicators />

      {/* السلة */}
      <CartIndicator />

      <span className={styles.separator} aria-hidden="true" />

      {/* العملة واللغة */}
      <LocaleSwitcher />

      {/* لوحة التحكم للمدير فقط */}
      {isAdmin && (
        <>
          <span className={styles.separator} aria-hidden="true" />

          <Link href="/admin" className={styles.action}>
            <LayoutDashboard size={19} strokeWidth={1.8} />
            <span>لوحة التحكم</span>
          </Link>
        </>
      )}
    </nav>
  );
}
