
"use client";

import { useMemo, useState } from "react";

import {
  Search,
  ShoppingCart,
  Clock,
  CheckCircle2,
  XCircle,
  Truck,
  Eye,
  X,
  MapPin,
  Phone,
  Mail,
  Package,
  CalendarDays,
} from "lucide-react";

import { useAppDispatch, useAppSelector } from "@/store/hooks";

import {
  selectOrders,
  updateOrderStatus,
} from "@/features/orders/ordersSlice";

import { cancelOrderAndRestock } from "@/features/orders/orderThunks";

import type { Order, OrderStatus } from "@/types/order";

import styles from "./Orders.module.css";

const statusLabels: Record<OrderStatus, string> = {
  pending: "قيد الانتظار",
  confirmed: "مؤكد",
  shipped: "تم الشحن",
  delivered: "تم التوصيل",
  cancelled: "ملغي",
};

const statusOptions: OrderStatus[] = [
  "pending",
  "confirmed",
  "shipped",
  "delivered",
  "cancelled",
];

export default function AdminOrdersPage() {
  const dispatch = useAppDispatch();

  const orders = useAppSelector(selectOrders);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const filteredOrders = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return orders.filter((order) => {
      const matchesSearch =
        order.id.toLowerCase().includes(normalizedSearch) ||
        order.customer.name.toLowerCase().includes(normalizedSearch) ||
        order.customer.phone.includes(normalizedSearch) ||
        order.customer.email.toLowerCase().includes(normalizedSearch);

      const matchesStatus =
        statusFilter === "all" || order.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [orders, search, statusFilter]);

  const pendingCount = orders.filter(
    (order) => order.status === "pending"
  ).length;

  const confirmedCount = orders.filter(
    (order) =>
      order.status === "confirmed" || order.status === "shipped"
  ).length;

  const deliveredCount = orders.filter(
    (order) => order.status === "delivered"
  ).length;

  const cancelledCount = orders.filter(
    (order) => order.status === "cancelled"
  ).length;

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("ar-EG", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });

  const handleStatusChange = (
    orderId: string,
    status: OrderStatus
  ) => {
    if (status === "cancelled") {
      const cancelled = dispatch(
        cancelOrderAndRestock(orderId)
      );

      if (!cancelled) return;
    } else {
      dispatch(
        updateOrderStatus({
          id: orderId,
          status,
        })
      );
    }

    setSelectedOrder((current) => {
      if (!current || current.id !== orderId) {
        return current;
      }

      return {
        ...current,
        status,
        stockReserved:
          status === "cancelled"
            ? false
            : current.stockReserved,
      };
    });
  };

  const getProductName = (item: Order["items"][number]) =>
    item.product.name;

  return (
    <main className={styles.page}>
      <div className={styles.heading}>
        <div>
          <span className={styles.eyebrow}>إدارة المتجر</span>
          <h1>الطلبات</h1>
          <p>متابعة طلبات العملاء وإدارة مراحل تنفيذها.</p>
        </div>
      </div>

      <section className={styles.stats}>
        <article className={styles.statCard}>
          <div className={styles.icon}>
            <ShoppingCart size={20} />
          </div>
          <span>إجمالي الطلبات</span>
          <strong>{orders.length}</strong>
        </article>

        <article className={styles.statCard}>
          <div className={styles.icon}>
            <Clock size={20} />
          </div>
          <span>قيد الانتظار</span>
          <strong>{pendingCount}</strong>
        </article>

        <article className={styles.statCard}>
          <div className={styles.icon}>
            <Truck size={20} />
          </div>
          <span>قيد التنفيذ والشحن</span>
          <strong>{confirmedCount}</strong>
        </article>

        <article className={styles.statCard}>
          <div className={styles.icon}>
            <CheckCircle2 size={20} />
          </div>
          <span>تم التوصيل</span>
          <strong>{deliveredCount}</strong>
        </article>

        <article className={styles.statCard}>
          <div className={styles.icon}>
            <XCircle size={20} />
          </div>
          <span>الطلبات الملغاة</span>
          <strong>{cancelledCount}</strong>
        </article>
      </section>

      <section className={styles.content}>
        <div className={styles.toolbar}>
          <div className={styles.search}>
            <Search size={19} />

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="ابحث برقم الطلب أو اسم العميل أو الهاتف..."
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            aria-label="تصفية حسب حالة الطلب"
          >
            <option value="all">كل الطلبات</option>
            <option value="pending">قيد الانتظار</option>
            <option value="confirmed">مؤكدة</option>
            <option value="shipped">تم الشحن</option>
            <option value="delivered">تم التوصيل</option>
            <option value="cancelled">ملغاة</option>
          </select>
        </div>

        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>رقم الطلب</th>
                <th>العميل</th>
                <th>عدد المنتجات</th>
                <th>الإجمالي</th>
                <th>طريقة الدفع</th>
                <th>التاريخ</th>
                <th>الحالة</th>
                <th>التفاصيل</th>
              </tr>
            </thead>

            <tbody>
              {filteredOrders.map((order) => (
                <tr key={order.id}>
                  <td className={styles.orderId}>{order.id}</td>

                  <td>
                    <div className={styles.customer}>
                      <strong>{order.customer.name}</strong>
                      <span>{order.customer.phone}</span>
                    </div>
                  </td>

                  <td>
                    {order.items.reduce(
                      (sum, item) => sum + item.quantity,
                      0
                    )}
                  </td>

                  <td className={styles.total}>
                    ${(order.totalUSD ?? order.subtotal).toFixed(2)}
                  </td>

                  <td>
                    {order.paymentMethod === "cash" ? "نقدًا" : "بطاقة"}
                  </td>

                  <td>{formatDate(order.createdAt)}</td>

                  <td>
                    <select
                      value={order.status}
                      disabled={order.status === "cancelled"}
                      onChange={(event) =>
                        handleStatusChange(
                          order.id,
                          event.target.value as OrderStatus
                        )
                      }
                      className={`${styles.statusSelect} ${styles[order.status]}`}
                      aria-label={`تغيير حالة الطلب ${order.id}`}
                    >
                      {statusOptions.map((status) => (
                        <option key={status} value={status}>
                          {statusLabels[status]}
                        </option>
                      ))}
                    </select>
                  </td>

                  <td>
                    <button
                      type="button"
                      className={styles.detailsButton}
                      onClick={() => setSelectedOrder(order)}
                      aria-label={`تفاصيل الطلب ${order.id}`}
                    >
                      <Eye size={17} />
                      التفاصيل
                    </button>
                  </td>
                </tr>
              ))}

              {filteredOrders.length === 0 && (
                <tr>
                  <td colSpan={8} className={styles.empty}>
                    لا توجد طلبات تطابق البحث.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {selectedOrder && (
        <div
          className={styles.modalOverlay}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedOrder(null);
            }
          }}
        >
          <section
            className={styles.modal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="order-details-title"
          >
            <div className={styles.modalHeader}>
              <div>
                <span className={styles.eyebrow}>تفاصيل الطلب</span>
                <h2 id="order-details-title">
                  {selectedOrder.id}
                </h2>
              </div>

              <button
                type="button"
                className={styles.closeButton}
                onClick={() => setSelectedOrder(null)}
                aria-label="إغلاق"
              >
                <X size={20} />
              </button>
            </div>

            <div className={styles.modalBody}>
              <div className={styles.detailsGrid}>
                <div className={styles.detailCard}>
                  <div className={styles.detailHeading}>
                    <Phone size={17} />
                    <strong>بيانات العميل</strong>
                  </div>

                  <p>{selectedOrder.customer.name}</p>
                  <p>{selectedOrder.customer.phone}</p>

                  {selectedOrder.customer.email && (
                    <p className={styles.detailMuted}>
                      <Mail size={14} />
                      {selectedOrder.customer.email}
                    </p>
                  )}
                </div>

                <div className={styles.detailCard}>
                  <div className={styles.detailHeading}>
                    <MapPin size={17} />
                    <strong>عنوان التوصيل</strong>
                  </div>

                  <p>{selectedOrder.customer.city}</p>
                  <p>{selectedOrder.customer.address}</p>
                </div>

                <div className={styles.detailCard}>
                  <div className={styles.detailHeading}>
                    <CalendarDays size={17} />
                    <strong>تاريخ الطلب</strong>
                  </div>

                  <p>{formatDate(selectedOrder.createdAt)}</p>
                </div>

                <div className={styles.detailCard}>
                  <div className={styles.detailHeading}>
                    <Package size={17} />
                    <strong>حالة الطلب</strong>
                  </div>

                  <span
                    className={`${styles.status} ${styles[selectedOrder.status]}`}
                  >
                    {statusLabels[selectedOrder.status]}
                  </span>
                </div>
              </div>

              <div className={styles.productsSection}>
                <h3>المنتجات المطلوبة</h3>

                <div className={styles.orderItems}>
                  {selectedOrder.items.map((item, index) => (
                    <article
                      key={`${item.product.id}-${index}`}
                      className={styles.orderItem}
                    >
                      <div className={styles.itemInfo}>
                        <strong>{getProductName(item)}</strong>

                        <span>
                          الكمية: {item.quantity}
                        </span>

                        {Object.entries(item.selectedVariants).length > 0 && (
                          <div className={styles.variants}>
                            {Object.entries(item.selectedVariants).map(
                              ([key, value]) => (
                                <span key={key}>
                                  {key}: {value}
                                </span>
                              )
                            )}
                          </div>
                        )}
                      </div>

                      <strong className={styles.itemPrice}>
                        ${(item.product.price * item.quantity).toFixed(2)}
                      </strong>
                    </article>
                  ))}
                </div>
              </div>

              <div className={styles.orderSummary}>
                <div>
                  <span>رسوم الشحن</span>
                  <strong>${(selectedOrder.shippingFeeUSD ?? 0).toFixed(2)}</strong>
                </div>
                <div>
                  <span>طريقة الدفع</span>
                  <strong>
                    {selectedOrder.paymentMethod === "cash"
                      ? "الدفع نقدًا عند الاستلام"
                      : "الدفع بالبطاقة"}
                  </strong>
                </div>

                <div className={styles.summaryTotal}>
                  <span>إجمالي الطلب</span>
                  <strong>${(selectedOrder.totalUSD ?? selectedOrder.subtotal).toFixed(2)}</strong>
                </div>
              </div>

              <div className={styles.modalActions}>
                <label htmlFor="order-status">تحديث حالة الطلب</label>

                <select
                  id="order-status"
                  value={selectedOrder.status}
                  disabled={selectedOrder.status === "cancelled"}
                  onChange={(event) =>
                    handleStatusChange(
                      selectedOrder.id,
                      event.target.value as OrderStatus
                    )
                  }
                  className={`${styles.statusSelect} ${styles.modalStatusSelect}`}
                >
                  {statusOptions.map((status) => (
                    <option key={status} value={status}>
                      {statusLabels[status]}
                    </option>
                  ))}
                </select>

                {selectedOrder.status === "cancelled" && (
                  <p className={styles.cancelledNote}>
                    لا يمكن تغيير حالة الطلب بعد إلغائه.
                  </p>
                )}
              </div>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
