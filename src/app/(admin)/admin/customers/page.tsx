
"use client";

import { useMemo, useState } from "react";
import {
  Search,
  Users,
  ShoppingBag,
  UserRound,
  Eye,
  X,
  Mail,
  Phone,
  MapPin,
  CalendarDays,
  Package,
} from "lucide-react";

import type { Order, OrderStatus } from "@/types/order";
import { useAppSelector } from "@/store/hooks";
import { selectOrders } from "@/features/orders/ordersSlice";

import styles from "./Customers.module.css";

interface CustomerRecord {
  key: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  address: string;
  ordersCount: number;
  totalSpent: number;
  lastOrder: string;
  orders: Order[];
}

const statusLabels: Record<OrderStatus, string> = {
  pending: "قيد الانتظار",
  confirmed: "تم التأكيد",
  shipped: "تم الشحن",
  delivered: "تم التسليم",
  cancelled: "ملغي",
};

const statusClasses: Record<OrderStatus, string> = {
  pending: "pending",
  confirmed: "confirmed",
  shipped: "shipped",
  delivered: "delivered",
  cancelled: "cancelled",
};

export default function AdminCustomersPage() {
  const orders = useAppSelector(selectOrders);
  const [search, setSearch] = useState("");
  const [selectedCustomer, setSelectedCustomer] =
    useState<CustomerRecord | null>(null);

  const customers = useMemo(() => {
    const customerList: CustomerRecord[] = [];

    orders.forEach((order) => {
      const email = order.customer.email?.trim().toLowerCase() ?? "";
      const phone = order.customer.phone?.trim() ?? "";

      if (!email && !phone) return;

      // مطابقة العميل بالبريد أو الهاتف لتجنب تكراره.
      const existing = customerList.find(
        (customer) =>
          (email && customer.email.toLowerCase() === email) ||
          (phone && customer.phone === phone)
      );

      if (existing) {
        existing.orders.push(order);
        existing.ordersCount += 1;

        if (order.status !== "cancelled") {
          existing.totalSpent += order.subtotal;
        }

        // استكمال بيانات العميل لو كانت ناقصة في الطلبات السابقة.
        if (!existing.email && order.customer.email) {
          existing.email = order.customer.email;
        }

        if (!existing.phone && phone) {
          existing.phone = phone;
        }

        if (!existing.name && order.customer.name) {
          existing.name = order.customer.name;
        }

        if (!existing.city && order.customer.city) {
          existing.city = order.customer.city;
        }

        if (!existing.address && order.customer.address) {
          existing.address = order.customer.address;
        }

        if (
          new Date(order.createdAt).getTime() >
          new Date(existing.lastOrder).getTime()
        ) {
          existing.lastOrder = order.createdAt;
          existing.name = order.customer.name || existing.name;
          existing.city = order.customer.city || existing.city;
          existing.address = order.customer.address || existing.address;
        }
      } else {
        customerList.push({
          key: email || phone,
          name: order.customer.name || "",
          email: order.customer.email || "",
          phone,
          city: order.customer.city || "",
          address: order.customer.address || "",
          ordersCount: 1,
          totalSpent:
            order.status === "cancelled" ? 0 : order.subtotal,
          lastOrder: order.createdAt,
          orders: [order],
        });
      }
    });

    return customerList.sort(
      (a, b) => b.totalSpent - a.totalSpent
    );
  }, [orders]);

  const filteredCustomers = customers.filter((customer) => {
    const query = search.trim().toLowerCase();

    if (!query) return true;

    return (
      customer.name.toLowerCase().includes(query) ||
      customer.email.toLowerCase().includes(query) ||
      customer.phone.includes(search.trim()) ||
      customer.city.toLowerCase().includes(query)
    );
  });

  const totalSpent = customers.reduce(
    (sum, customer) => sum + customer.totalSpent,
    0
  );

  const totalCustomerOrders = customers.reduce(
    (sum, customer) => sum + customer.ordersCount,
    0
  );

  const formatDate = (date: string) => {
    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "—";

    return parsedDate.toLocaleDateString("ar-EG", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const formatPrice = (price: number) => `$${price.toFixed(2)}`;

  return (
    <main className={styles.page}>
      <header className={styles.heading}>
        <div>
          <span className={styles.eyebrow}>إدارة المتجر</span>
          <h1>العملاء</h1>
          <p>
            عرض بيانات العملاء ومتابعة مشترياتهم وسجل طلباتهم.
          </p>
        </div>
      </header>

      <section className={styles.stats}>
        <article className={styles.statCard}>
          <div className={styles.icon}>
            <Users size={21} />
          </div>
          <span>إجمالي العملاء</span>
          <strong>{customers.length}</strong>
        </article>

        <article className={styles.statCard}>
          <div className={styles.icon}>
            <ShoppingBag size={21} />
          </div>
          <span>إجمالي الطلبات</span>
          <strong>{totalCustomerOrders}</strong>
        </article>

        <article className={styles.statCard}>
          <div className={styles.icon}>
            <UserRound size={21} />
          </div>
          <span>إجمالي المشتريات غير الملغاة</span>
          <strong>{formatPrice(totalSpent)}</strong>
        </article>
      </section>

      <section className={styles.content}>
        <div className={styles.toolbar}>
          <div className={styles.search}>
            <Search size={19} />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="ابحث بالاسم أو البريد أو الهاتف أو المدينة..."
            />
          </div>

          <span className={styles.resultCount}>
            {filteredCustomers.length} عميل
          </span>
        </div>

        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>العميل</th>
                <th>رقم الهاتف</th>
                <th>المدينة</th>
                <th>عدد الطلبات</th>
                <th>إجمالي المشتريات</th>
                <th>آخر طلب</th>
                <th>التفاصيل</th>
              </tr>
            </thead>

            <tbody>
              {filteredCustomers.map((customer) => (
                <tr key={customer.key}>
                  <td>
                    <div className={styles.customerCell}>
                      <div className={styles.avatar}>
                        {customer.name.trim().charAt(0) || "؟"}
                      </div>

                      <div className={styles.customerInfo}>
                        <strong>{customer.name || "عميل بدون اسم"}</strong>
                        <span>
                          {customer.email || "لا يوجد بريد إلكتروني"}
                        </span>
                      </div>
                    </div>
                  </td>

                  <td>{customer.phone || "—"}</td>
                  <td>{customer.city || "—"}</td>
                  <td>{customer.ordersCount}</td>

                  <td className={styles.total}>
                    {formatPrice(customer.totalSpent)}
                  </td>

                  <td>{formatDate(customer.lastOrder)}</td>

                  <td>
                    <button
                      type="button"
                      className={styles.detailsButton}
                      onClick={() => setSelectedCustomer(customer)}
                      aria-label={`عرض تفاصيل ${customer.name}`}
                    >
                      <Eye size={16} />
                      عرض
                    </button>
                  </td>
                </tr>
              ))}

              {filteredCustomers.length === 0 && (
                <tr>
                  <td colSpan={7} className={styles.empty}>
                    لا توجد بيانات عملاء مطابقة لبحثك.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {selectedCustomer && (
        <div
          className={styles.modalOverlay}
          onClick={() => setSelectedCustomer(null)}
        >
          <section
            className={styles.modal}
            onClick={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="customer-modal-title"
          >
            <header className={styles.modalHeader}>
              <div>
                <span className={styles.eyebrow}>ملف العميل</span>
                <h2 id="customer-modal-title">
                  {selectedCustomer.name || "عميل بدون اسم"}
                </h2>
              </div>

              <button
                type="button"
                className={styles.closeButton}
                onClick={() => setSelectedCustomer(null)}
                aria-label="إغلاق"
              >
                <X size={20} />
              </button>
            </header>

            <div className={styles.customerDetails}>
              <div className={styles.detailItem}>
                <Mail size={17} />
                <div>
                  <span>البريد الإلكتروني</span>
                  <strong>
                    {selectedCustomer.email || "غير متوفر"}
                  </strong>
                </div>
              </div>

              <div className={styles.detailItem}>
                <Phone size={17} />
                <div>
                  <span>رقم الهاتف</span>
                  <strong>
                    {selectedCustomer.phone || "غير متوفر"}
                  </strong>
                </div>
              </div>

              <div className={styles.detailItem}>
                <MapPin size={17} />
                <div>
                  <span>العنوان</span>
                  <strong>
                    {[selectedCustomer.city, selectedCustomer.address]
                      .filter(Boolean)
                      .join(" - ") || "غير متوفر"}
                  </strong>
                </div>
              </div>

              <div className={styles.detailItem}>
                <ShoppingBag size={17} />
                <div>
                  <span>عدد الطلبات</span>
                  <strong>{selectedCustomer.ordersCount}</strong>
                </div>
              </div>
            </div>

            <div className={styles.customerSummary}>
              <div>
                <span>إجمالي المشتريات غير الملغاة</span>
                <strong>
                  {formatPrice(selectedCustomer.totalSpent)}
                </strong>
              </div>

              <div>
                <span>آخر طلب</span>
                <strong>{formatDate(selectedCustomer.lastOrder)}</strong>
              </div>
            </div>

            <div className={styles.ordersSection}>
              <div className={styles.sectionHeading}>
                <h3>سجل الطلبات</h3>
                <span>{selectedCustomer.orders.length} طلب</span>
              </div>

              <div className={styles.ordersList}>
                {[...selectedCustomer.orders]
                  .sort(
                    (a, b) =>
                      new Date(b.createdAt).getTime() -
                      new Date(a.createdAt).getTime()
                  )
                  .map((order) => (
                    <article className={styles.orderCard} key={order.id}>
                      <div className={styles.orderHeader}>
                        <div>
                          <strong>طلب #{order.id}</strong>
                          <span>
                            <CalendarDays size={13} />
                            {formatDate(order.createdAt)}
                          </span>
                        </div>

                        <span
                          className={`${styles.status} ${
                            styles[statusClasses[order.status]]
                          }`}
                        >
                          {statusLabels[order.status]}
                        </span>
                      </div>

                      <div className={styles.orderProducts}>
                        {order.items.map((item, index) => (
                          <div
                            className={styles.orderProduct}
                            key={`${order.id}-${item.product.id}-${index}`}
                          >
                            <Package size={15} />
                            <span>{item.product.name}</span>
                            <small>× {item.quantity}</small>
                          </div>
                        ))}
                      </div>

                      <div className={styles.orderFooter}>
                        <span>
                          {order.paymentMethod === "cash"
                            ? "الدفع نقدًا"
                            : "الدفع بالبطاقة"}
                        </span>

                        <strong>{formatPrice(order.subtotal)}</strong>
                      </div>
                    </article>
                  ))}
              </div>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
