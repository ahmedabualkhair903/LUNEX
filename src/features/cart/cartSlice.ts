import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { Product } from "@/types/product";

export interface CartItem {
  lineId: string;
  product: Product;
  quantity: number;
  selectedVariants: Record<string, string>;
}

interface CartState {
  items: CartItem[];
}

interface AddToCartPayload {
  product: Product;
  selectedVariants?: Record<string, string>;
  quantity?: number;
}

interface UpdateCartQuantityPayload {
  lineId: string;
  quantity: number;
}

const initialState: CartState = {
  items: [],
};

function createLineId(
  productId: string,
  selectedVariants: Record<string, string>
) {
  const variantsKey = Object.entries(selectedVariants)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([name, value]) => `${name}:${value}`)
    .join("|");

  return `${productId}::${variantsKey}`;
}

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    addToCart: (state, action: PayloadAction<AddToCartPayload>) => {
      const { product } = action.payload;
      const selectedVariants = action.payload.selectedVariants ?? {};
      const requestedQuantity = Math.max(
        1,
        Math.floor(action.payload.quantity ?? 1)
      );

      if (!product.isAvailable || product.stock <= 0) return;

      const lineId = createLineId(product.id, selectedVariants);
      const existingItem = state.items.find(
        (item) => item.lineId === lineId
      );

      if (existingItem) {
        existingItem.quantity = Math.min(
          product.stock,
          existingItem.quantity + requestedQuantity
        );
      } else {
        state.items.push({
          lineId,
          product,
          quantity: Math.min(product.stock, requestedQuantity),
          selectedVariants,
        });
      }
    },

    removeFromCart: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter(
        (item) => item.lineId !== action.payload
      );
    },

    updateCartQuantity: (
      state,
      action: PayloadAction<UpdateCartQuantityPayload>
    ) => {
      const { lineId, quantity } = action.payload;
      const item = state.items.find((item) => item.lineId === lineId);

      if (!item) return;

      if (quantity <= 0) {
        state.items = state.items.filter(
          (item) => item.lineId !== lineId
        );
      } else {
        item.quantity = Math.min(
          item.product.stock,
          Math.floor(quantity)
        );
      }
    },

    clearCart: (state) => {
      state.items = [];
    },

    hydrateCart: (state, action: PayloadAction<CartItem[]>) => {
      state.items = action.payload.map((item) => {
        const selectedVariants = item.selectedVariants ?? {};

        return {
          ...item,
          selectedVariants,
          lineId:
            item.lineId ??
            createLineId(item.product.id, selectedVariants),
        };
      });
    },
  },
});

export const {
  addToCart,
  removeFromCart,
  updateCartQuantity,
  clearCart,
  hydrateCart,
} = cartSlice.actions;

export const selectCartItems = (state: { cart: CartState }) =>
  state.cart.items;

export const selectCartTotalQuantity = (state: { cart: CartState }) =>
  state.cart.items.reduce(
    (total, item) => total + item.quantity,
    0
  );

export const selectCartTotalPrice = (state: { cart: CartState }) =>
  state.cart.items.reduce(
    (total, item) => total + item.product.price * item.quantity,
    0
  );

export default cartSlice.reducer;
