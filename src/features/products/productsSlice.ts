
import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { Product } from "@/types/product";
import { products as initialProducts } from "@/data/products";

interface ProductsState {
  items: Product[];
}

interface StockPayload {
  items: {
    id: string;
    quantity: number;
  }[];
  updatedAt: string;
}

const initialState: ProductsState = {
  items: initialProducts,
};

const productsSlice = createSlice({
  name: "products",
  initialState,

  reducers: {
    hydrateProducts: (state, action: PayloadAction<Product[]>) => {
      state.items = action.payload.map((product) => ({
        ...product,
        // Older saved products did not track manual availability separately.
        isManuallyDisabled:
          product.isManuallyDisabled ??
          (!product.isAvailable && product.stock > 0),
      }));
    },

    addProduct: (state, action: PayloadAction<Product>) => {
      const exists = state.items.some(
        (product) => product.id === action.payload.id
      );

      if (!exists) {
        state.items.unshift(action.payload);
      }
    },

    updateProduct: (state, action: PayloadAction<Product>) => {
      const index = state.items.findIndex(
        (product) => product.id === action.payload.id
      );

      if (index !== -1) {
        state.items[index] = action.payload;
      }
    },

    deleteProduct: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter(
        (product) => product.id !== action.payload
      );
    },

    decreaseProductStock: (
      state,
      action: PayloadAction<StockPayload>
    ) => {
      for (const item of action.payload.items) {
        const product = state.items.find(
          (product) => product.id === item.id
        );

        if (!product) continue;

        product.stock = Math.max(0, product.stock - item.quantity);
        product.isAvailable =
          product.stock > 0 && !product.isManuallyDisabled;
        product.updatedAt = action.payload.updatedAt;
      }
    },

    restoreProductStock: (
      state,
      action: PayloadAction<StockPayload>
    ) => {
      for (const item of action.payload.items) {
        const product = state.items.find(
          (product) => product.id === item.id
        );

        if (!product) continue;

        product.stock += item.quantity;
        product.isAvailable =
          product.stock > 0 && !product.isManuallyDisabled;
        product.updatedAt = action.payload.updatedAt;
      }
    },

    setProductAvailability: (
      state,
      action: PayloadAction<{
        id: string;
        isAvailable: boolean;
        updatedAt: string;
      }>
    ) => {
      const product = state.items.find(
        (item) => item.id === action.payload.id
      );

      if (product) {
        product.isManuallyDisabled = !action.payload.isAvailable;
        product.isAvailable =
          action.payload.isAvailable && product.stock > 0;
        product.updatedAt = action.payload.updatedAt;
      }
    },
  },
});

export const {
  hydrateProducts,
  addProduct,
  updateProduct,
  deleteProduct,
  decreaseProductStock,
  restoreProductStock,
  setProductAvailability,
} = productsSlice.actions;

export const selectProducts = (state: { products: ProductsState }) =>
  state.products.items;

export default productsSlice.reducer;
