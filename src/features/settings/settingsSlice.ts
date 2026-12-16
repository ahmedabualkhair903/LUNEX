
import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

import type {
  LanguageCode,
  CurrencyCode,
  LocaleSettings,
} from "@/types/locale";

import { defaultLanguage, defaultCurrency } from "@/data/locale";

const initialState: LocaleSettings = {
  language: defaultLanguage,
  currency: defaultCurrency,
};

const settingsSlice = createSlice({
  name: "settings",
  initialState,
  reducers: {
    setLanguage(state, action: PayloadAction<LanguageCode>) {
      state.language = action.payload;
    },

    setCurrency(state, action: PayloadAction<CurrencyCode>) {
      state.currency = action.payload;
    },

    hydrateSettings(state, action: PayloadAction<LocaleSettings>) {
      state.language = action.payload.language;
      state.currency = action.payload.currency;
    },
  },
});

export const {
  setLanguage,
  setCurrency,
  hydrateSettings,
} = settingsSlice.actions;

export const selectLanguage = (state: { settings: LocaleSettings }) =>
  state.settings.language;

export const selectCurrency = (state: { settings: LocaleSettings }) =>
  state.settings.currency;

export default settingsSlice.reducer;
