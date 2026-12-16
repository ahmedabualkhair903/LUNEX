
import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { CurrencyCode } from "@/types/locale";

export interface StorefrontSettings {
  storeName: string;
  storeDescription: string;
  storeEmail: string;
  storePhone: string;
  storeAddress: string;
  shippingFee: number;
  freeShippingThreshold: number;
  shippingCurrency: CurrencyCode;
  acceptOrders: boolean;
}

export const defaultStorefrontSettings: StorefrontSettings = {
  storeName: "LUNEX",
  storeDescription: "متجرك الإلكتروني لكل ما تحتاجه.",
  storeEmail: "",
  storePhone: "",
  storeAddress: "",
  shippingFee: 5,
  freeShippingThreshold: 100,
  shippingCurrency: "USD",
  acceptOrders: true,
};

const storeSettingsSlice = createSlice({
  name: "storeSettings",
  initialState: defaultStorefrontSettings,
  reducers: {
    hydrateStoreSettings: (
      _state,
      action: PayloadAction<StorefrontSettings>
    ) => action.payload,

    updateStoreSettings: (
      state,
      action: PayloadAction<Partial<StorefrontSettings>>
    ) => {
      Object.assign(state, action.payload);
    },
  },
});

export const {
  hydrateStoreSettings,
  updateStoreSettings,
} = storeSettingsSlice.actions;

export const selectStoreSettings = (state: {
  storeSettings: StorefrontSettings;
}) => state.storeSettings;

export default storeSettingsSlice.reducer;
