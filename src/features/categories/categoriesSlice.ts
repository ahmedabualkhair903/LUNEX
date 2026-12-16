
import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

import type { Category } from "@/types/category";
import { categories as initialCategories } from "@/data/categories";

interface CategoriesState {
  items: Category[];
}

const initialState: CategoriesState = {
  items: initialCategories,
};

const categoriesSlice = createSlice({
  name: "categories",
  initialState,
  reducers: {
    hydrateCategories: (
      state,
      action: PayloadAction<Category[]>
    ) => {
      state.items = action.payload;
    },

    addCategory: (
      state,
      action: PayloadAction<Category>
    ) => {
      const exists = state.items.some(
        (category) =>
          category.id === action.payload.id ||
          category.slug === action.payload.slug
      );

      if (!exists) {
        state.items.push(action.payload);
      }
    },

    updateCategory: (
      state,
      action: PayloadAction<Category>
    ) => {
      const index = state.items.findIndex(
        (category) => category.id === action.payload.id
      );

      if (index !== -1) {
        state.items[index] = {
          ...action.payload,
          slug: state.items[index].slug,
        };
      }
    },

    deleteCategory: (
      state,
      action: PayloadAction<string>
    ) => {
      state.items = state.items.filter(
        (category) => category.id !== action.payload
      );
    },

    toggleCategoryFeatured: (
      state,
      action: PayloadAction<string>
    ) => {
      const category = state.items.find(
        (item) => item.id === action.payload
      );

      if (category) {
        category.isFeatured = !category.isFeatured;
      }
    },
  },
});

export const {
  hydrateCategories,
  addCategory,
  updateCategory,
  deleteCategory,
  toggleCategoryFeatured,
} = categoriesSlice.actions;

export const selectCategories = (
  state: { categories: CategoriesState }
) => state.categories.items;

export default categoriesSlice.reducer;
