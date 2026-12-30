
"use client";

import { useEffect } from "react";
import { Provider } from "react-redux";

import { store } from "./index";

import { hydrateCart } from "@/features/cart/cartSlice";
import { hydrateWishlist } from "@/features/wishlist/wishlistSlice";
import { hydrateOrders } from "@/features/orders/ordersSlice";
import { hydrateAuth } from "@/features/auth/authSlice";
import { hydrateSettings } from "@/features/settings/settingsSlice";
import { hydrateProducts } from "@/features/products/productsSlice";
import { hydrateCategories } from "@/features/categories/categoriesSlice";
import { hydrateStoreSettings } from "@/features/storeSettings/storeSettingsSlice";

import type { CartItem } from "@/features/cart/cartSlice";
import type { Product } from "@/types/product";
import type { Order } from "@/types/order";
import type { User } from "@/types/user";
import type { LocaleSettings } from "@/types/locale";
import type { Category } from "@/types/category";
import type { StorefrontSettings } from "@/features/storeSettings/storeSettingsSlice";

interface StoreProviderProps {
  children: React.ReactNode;
}

function restoreStoredValue<T>(
  key: string,
  restore: (value: T) => void
) {
  try {
    const savedValue = localStorage.getItem(key);

    if (savedValue === null) return;

    restore(JSON.parse(savedValue) as T);
  } catch (error) {
    console.error(`Failed to restore "${key}" from localStorage.`, error);
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export default function StoreProvider({ children }: StoreProviderProps) {
  useEffect(() => {
    restoreStoredValue<Partial<LocaleSettings>>(
      "store-settings",
      (parsedSettings) => {
        if (
          ["ar", "en", "fr", "es", "de", "tr", "zh", "ja", "pt"].includes(
            parsedSettings.language ?? ""
          ) &&
          ["EGP", "USD"].includes(parsedSettings.currency ?? "")
        ) {
          store.dispatch(hydrateSettings(parsedSettings as LocaleSettings));
        }
      }
    );

    restoreStoredValue<Partial<StorefrontSettings>>(
      "store-business-settings",
      (parsedStoreSettings) => {
        if (!isRecord(parsedStoreSettings)) return;

        store.dispatch(
          hydrateStoreSettings({
            storeName:
              parsedStoreSettings.storeName ?? "LUNEX",
            storeDescription:
              parsedStoreSettings.storeDescription ??
              "متجرك الإلكتروني لكل ما تحتاجه.",
            storeEmail: parsedStoreSettings.storeEmail ?? "",
            storePhone: parsedStoreSettings.storePhone ?? "",
            storeAddress: parsedStoreSettings.storeAddress ?? "",
            shippingFee: Math.max(
              0,
              Number(parsedStoreSettings.shippingFee ?? 5)
            ),
            freeShippingThreshold: Math.max(
              0,
              Number(parsedStoreSettings.freeShippingThreshold ?? 100)
            ),
            shippingCurrency:
              parsedStoreSettings.shippingCurrency === "EGP"
                ? "EGP"
                : "USD",
            acceptOrders: parsedStoreSettings.acceptOrders ?? true,
          })
        );
      }
    );

    restoreStoredValue<Product[]>("store-products", (parsedProducts) => {
      if (Array.isArray(parsedProducts)) {
        store.dispatch(hydrateProducts(parsedProducts));
      }
    });

    restoreStoredValue<CartItem[]>("store-cart", (parsedCart) => {
      if (Array.isArray(parsedCart)) {
        store.dispatch(hydrateCart(parsedCart));
      }
    });

    restoreStoredValue<Product[]>("store-wishlist", (parsedWishlist) => {
      if (Array.isArray(parsedWishlist)) {
        store.dispatch(hydrateWishlist(parsedWishlist));
      }
    });

    restoreStoredValue<Order[]>("store-orders", (parsedOrders) => {
      if (Array.isArray(parsedOrders)) {
        store.dispatch(hydrateOrders(parsedOrders));
      }
    });

    restoreStoredValue<User | null>("store-user", (parsedUser) => {
      if (parsedUser === null || isRecord(parsedUser)) {
        store.dispatch(hydrateAuth(parsedUser as User | null));
      }
    });

    restoreStoredValue<Category[]>(
      "store-categories",
      (parsedCategories) => {
        if (Array.isArray(parsedCategories)) {
          store.dispatch(hydrateCategories(parsedCategories));
        }
      }
    );

    const unsubscribe = store.subscribe(() => {    const unsubscribe = store.subscribe(() => {
      const state = store.getState();

      localStorage.setItem(
        "store-products",
        JSON.stringify(state.products.items)
      );
      localStorage.setItem(
        "store-cart",
        JSON.stringify(state.cart.items)
      );
      localStorage.setItem(
        "store-wishlist",
        JSON.stringify(state.wishlist.items)
      );
      localStorage.setItem(
        "store-orders",
        JSON.stringify(state.orders.items)
      );
      localStorage.setItem(
        "store-settings",
        JSON.stringify(state.settings)
      );
      localStorage.setItem(
        "store-categories",
        JSON.stringify(state.categories.items)
      );
      localStorage.setItem(
        "store-business-settings",
        JSON.stringify(state.storeSettings)
      );

      if (state.auth.user) {
        localStorage.setItem("store-user", JSON.stringify(state.auth.user));
      } else {
        localStorage.removeItem("store-user");
      }
    });

    return unsubscribe;
  }, []);

  return (
    <Provider store={store} serverState={store.getState()}>
      {children}
    </Provider>
  );
}
