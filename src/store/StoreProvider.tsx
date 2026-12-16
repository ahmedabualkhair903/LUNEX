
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

export default function StoreProvider({ children }: StoreProviderProps) {
  useEffect(() => {
    try {
      const savedCart = localStorage.getItem("store-cart");
      const savedWishlist = localStorage.getItem("store-wishlist");
      const savedOrders = localStorage.getItem("store-orders");
      const savedUser = localStorage.getItem("store-user");
      const savedSettings = localStorage.getItem("store-settings");
      const savedProducts = localStorage.getItem("store-products");
      const savedCategories = localStorage.getItem("store-categories");
      const savedStoreSettings = localStorage.getItem(
        "store-business-settings"
      );

      if (savedSettings) {
        const parsedSettings = JSON.parse(
          savedSettings
        ) as Partial<LocaleSettings>;

        if (
          ["ar", "en", "fr", "es", "de", "tr", "zh", "ja", "pt"].includes(
            parsedSettings.language ?? ""
          ) &&
          ["EGP", "USD"].includes(parsedSettings.currency ?? "")
        ) {
          store.dispatch(hydrateSettings(parsedSettings as LocaleSettings));
        }
      }

      if (savedStoreSettings) {
        const parsedStoreSettings = JSON.parse(
          savedStoreSettings
        ) as Partial<StorefrontSettings>;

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

      if (savedProducts) {
        const parsedProducts = JSON.parse(savedProducts) as Product[];

        if (Array.isArray(parsedProducts)) {
          store.dispatch(hydrateProducts(parsedProducts));
        }
      }

      if (savedCart) {
        store.dispatch(hydrateCart(JSON.parse(savedCart) as CartItem[]));
      }

      if (savedWishlist) {
        store.dispatch(hydrateWishlist(JSON.parse(savedWishlist) as Product[]));
      }

      if (savedOrders) {
        store.dispatch(hydrateOrders(JSON.parse(savedOrders) as Order[]));
      }

      if (savedUser) {
        store.dispatch(hydrateAuth(JSON.parse(savedUser) as User));
      }

      if (savedCategories) {
        const parsedCategories = JSON.parse(savedCategories) as Category[];

        if (Array.isArray(parsedCategories)) {
          store.dispatch(hydrateCategories(parsedCategories));
        }
      }
    } catch {
      console.error("Failed to restore saved store data.");
    }

    const unsubscribe = store.subscribe(() => {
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
