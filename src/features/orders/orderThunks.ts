
import type { Order } from "@/types/order";
import type { AppDispatch, RootState } from "@/store";

import {
  addOrder,
  cancelOrder,
} from "./ordersSlice";

import {
  decreaseProductStock,
  restoreProductStock,
} from "@/features/products/productsSlice";

export const placeOrder =
  (order: Order) =>
  (dispatch: AppDispatch, getState: () => RootState) => {
    if (!getState().storeSettings.acceptOrders) {
      return {
        success: false as const,
        reason: "orders-disabled" as const,
      };
    }

    const products = getState().products.items;

    // تجميع الكميات لو المنتج موجود في أكثر من سطر بالسلة.
    const requiredStock = new Map<string, number>();

    for (const item of order.items) {
      const currentQuantity = requiredStock.get(item.product.id) ?? 0;

      requiredStock.set(
        item.product.id,
        currentQuantity + item.quantity
      );
    }

    // التأكد من توفر كل المنتجات قبل خصم أي كمية.
    for (const [productId, quantity] of requiredStock) {
      const product = products.find(
        (item) => item.id === productId
      );

      if (
        !product ||
        !product.isAvailable ||
        !Number.isFinite(product.stock) ||
        product.stock < quantity
      ) {
        return {
          success: false as const,
          reason: "stock-unavailable" as const,
        };
      }
    }

    const stockItems = Array.from(
      requiredStock,
      ([id, quantity]) => ({ id, quantity })
    );

    const updatedAt = new Date().toISOString();

    dispatch(
      decreaseProductStock({
        items: stockItems,
        updatedAt,
      })
    );

    dispatch(
      addOrder({
        ...order,
        stockReserved: true,
      })
    );

    return {
      success: true as const,
    };
  };

export const cancelOrderAndRestock =
  (orderId: string) =>
  (dispatch: AppDispatch, getState: () => RootState) => {
    const order = getState().orders.items.find(
      (item) => item.id === orderId
    );

    if (!order || order.status === "cancelled") {
      return false;
    }

    // استرجاع المخزون فقط لو كان قد تم خصمه لهذا الطلب.
    if (order.stockReserved) {
      dispatch(
        restoreProductStock({
          items: order.items.map((item) => ({
            id: item.product.id,
            quantity: item.quantity,
          })),
          updatedAt: new Date().toISOString(),
        })
      );
    }

    dispatch(cancelOrder(orderId));

    return true;
  };
