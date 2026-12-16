
import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

import type { Order, OrderStatus } from "@/types/order";

interface OrdersState {
  items: Order[];
}

interface UpdateOrderStatusPayload {
  id: string;
  status: OrderStatus;
}

const initialState: OrdersState = {
  items: [],
};

const ordersSlice = createSlice({
  name: "orders",
  initialState,

  reducers: {
    addOrder(state, action: PayloadAction<Order>) {
      state.items.unshift(action.payload);
    },

    hydrateOrders(state, action: PayloadAction<Order[]>) {
      state.items = action.payload;
    },

    updateOrderStatus(
      state,
      action: PayloadAction<UpdateOrderStatusPayload>
    ) {
      const order = state.items.find(
        (item) => item.id === action.payload.id
      );

      if (
        !order ||
        order.status === "cancelled" ||
        action.payload.status === "cancelled"
      ) {
        return;
      }

      order.status = action.payload.status;
    },

    cancelOrder(state, action: PayloadAction<string>) {
      const order = state.items.find(
        (item) => item.id === action.payload
      );

      if (!order || order.status === "cancelled") {
        return;
      }

      order.status = "cancelled" satisfies OrderStatus;
      order.stockReserved = false;
    },

    clearOrders(state) {
      state.items = [];
    },
  },
});

export const {
  addOrder,
  hydrateOrders,
  updateOrderStatus,
  cancelOrder,
  clearOrders,
} = ordersSlice.actions;

export const selectOrders = (state: { orders: OrdersState }) =>
  state.orders.items;

export default ordersSlice.reducer;
