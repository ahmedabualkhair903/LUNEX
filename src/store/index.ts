
import { configureStore } from "@reduxjs/toolkit";

import cartReducer from "@/features/cart/cartSlice";
import wishlistReducer from "@/features/wishlist/wishlistSlice";
import ordersReducer from "@/features/orders/ordersSlice";
import authReducer from "@/features/auth/authSlice";
import settingsReducer from "@/features/settings/settingsSlice";
import productsReducer from "@/features/products/productsSlice";
import categoriesReducer from "@/features/categories/categoriesSlice";
import storeSettingsReducer from "@/features/storeSettings/storeSettingsSlice";

export const store = configureStore({
  reducer: {
    settings: settingsReducer,
    storeSettings: storeSettingsReducer,
    orders: ordersReducer,
    auth: authReducer,
    cart: cartReducer,
    wishlist: wishlistReducer,
    products: productsReducer,
    categories: categoriesReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
