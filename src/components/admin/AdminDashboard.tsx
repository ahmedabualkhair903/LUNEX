
"use client";

import { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import type { RootState } from "@/store";
import type { Order } from "@/types/order";

import { selectProducts } from "@/features/products/productsSlice";
import { selectCategories } from "@/features/categories/categoriesSlice";

import {
  useReactTable,
  getCoreRowModel,
  flexRender,
  type ColumnDef,
} from "@tanstack/react-table";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";

import {
  Wallet,
  ShoppingBag,
  Package,
  Users,
  ArrowUpLeft,
  Clock3,
  CheckCircle2,
  XCircle,
  Truck,
  TrendingUp,
  ChartNoAxesCombined,
  ArrowLeft,
  ClipboardList,
} from "lucide-react";

import Link from "next/link";
import styles from "./AdminDashboard.module.css";

function formatNumber(value: number) {
  return new Intl.NumberFormat("ar-EG").format(value);
}

function formatMoney(value: number) {
  return formatNumber(value);
}

function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat("ar-EG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function getDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getStatus(status: Order["status"]) {
  switch (status) {
    case "pending":
      return {
        label: "قيد الانتظار",
        className: styles.pending,
        icon: Clock3,
      };

    case "confirmed":
      return {
        label: "مؤكد",
        className: styles.confirmed,
        icon: CheckCircle2,
      };

    case "shipped":
      return {
        label: "تم الشحن",
        className: styles.shipped,
        icon: Truck,
      };

    case "delivered":
      return {
        label: "تم التوصيل",
        className: styles.delivered,
        icon: CheckCircle2,
      };

    case "cancelled":
      return {
        label: "ملغي",
        className: styles.cancelled,
        icon: XCircle,
      };
  }
}

type ChartDay = {
  key: string;
  label: string;
  sales: number;
};

export default function AdminDashboard() {
  const orders = useSelector(
    (state: RootState) => state.orders.items
  );
  const products = useSelector(selectProducts);
  const categories = useSelector(selectCategories);

  const [chartData, setChartData] = useState<ChartDay[]>([]);

  useEffect(() => {
    Promise.resolve().then(() => {
      const today = new Date();

      const days: ChartDay[] = [];

      for (let i = 6; i >= 0; i--) {
        const date = new Date(
          today.getFullYear(),
          today.getMonth(),
          today.getDate() - i
        );

        days.push({
          key: getDateKey(date),
          label: new Intl.DateTimeFormat("ar-EG", {
            weekday: "short",
          }).format(date),
          sales: 0,
        });
      }

      const salesByDate = new Map(
        days.map((day) => [day.key, day])
      );

      orders.forEach((order) => {
        if (order.status === "cancelled") return;

        const date = new Date(order.createdAt);

        if (Number.isNaN(date.getTime())) return;

        const day = salesByDate.get(getDateKey(date));

        if (day) {
          day.sales += order.subtotal;
        }
      });

      setChartData(days);
    });
  }, [orders]);

  const stats = useMemo(() => {
    const validOrders = orders.filter(
      (order) => order.status !== "cancelled"
    );

    const sales = validOrders.reduce(
      (total, order) => total + order.subtotal,
      0
    );

    const uniqueCustomers = new Set(
      orders
        .map((order) => order.customer.email.trim().toLowerCase())
        .filter(Boolean)
    );

    return {
      sales,
      ordersCount: orders.length,
      productsCount: products.length,
      customersCount: uniqueCustomers.size,
      pendingOrders: orders.filter(
        (order) => order.status === "pending"
      ).length,
      confirmedOrders: orders.filter(
        (order) => order.status === "confirmed"
      ).length,
      shippedOrders: orders.filter(
        (order) => order.status === "shipped"
      ).length,
      deliveredOrders: orders.filter(
        (order) => order.status === "delivered"
      ).length,
      cancelledOrders: orders.filter(
        (order) => order.status === "cancelled"
      ).length,
    };
  }, [orders, products, categories]);

  const columns = useMemo<ColumnDef<Order, unknown>[]>(
    () => [
      {
        accessorKey: "id",
        header: "رقم الطلب",
        cell: ({ row }) => (
          <span className={styles.orderId}>
            #{row.original.id.slice(-8)}
          </span>
        ),
      },
      {
        accessorFn: (row) => row.customer.name,
        id: "customer",
        header: "العميل",
        cell: ({ row }) => (
          <div className={styles.customerCell}>
            <div className={styles.customerAvatar}>
              {row.original.customer.name.charAt(0) || "؟"}
            </div>

            <div>
              <strong>{row.original.customer.name}</strong>
              <span>{row.original.customer.email}</span>
            </div>
          </div>
        ),
      },
      {
        accessorKey: "createdAt",
        header: "التاريخ",
        cell: ({ row }) => (
          <span className={styles.dateCell}>
            {formatDate(row.original.createdAt)}
          </span>
        ),
      },
      {
        accessorKey: "subtotal",
        header: "قيمة الطلب",
        cell: ({ row }) => (
          <strong className={styles.amount}>
            {formatMoney(row.original.subtotal)}
          </strong>
        ),
      },
      {
        accessorKey: "status",
        header: "الحالة",
        cell: ({ row }) => {
          const status = getStatus(row.original.status);

       if (!status) {
        return (
    <span className={`${styles.status} ${styles.unknown}`}>
      حالة غير معروفة
    </span>
  );
}

const StatusIcon = status.icon;

          return (
            <span className={`${styles.status} ${status.className}`}>
              <StatusIcon size={14} />
              {status.label}
            </span>
          );
        },
      },
    ],
    []
  );

  const latestOrders = useMemo(
    () =>
      [...orders]
        .sort(
          (a, b) =>
            new Date(b.createdAt).getTime() -
            new Date(a.createdAt).getTime()
        )
        .slice(0, 6),
    [orders]
  );

  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data: latestOrders,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getRowId: (row) => row.id,
  });

  const statCards = [
    {
      title: "إجمالي المبيعات",
      value: formatMoney(stats.sales),
      description: "باستثناء الطلبات الملغاة",
      icon: Wallet,
      color: "blue",
    },
    {
      title: "إجمالي الطلبات",
      value: formatNumber(stats.ordersCount),
      description: `${formatNumber(stats.pendingOrders)} طلب قيد الانتظار`,
      icon: ShoppingBag,
      color: "gold",
    },
    {
      title: "المنتجات",
      value: formatNumber(stats.productsCount),
      description: `${formatNumber(categories.length)} أقسام في المتجر`,
      icon: Package,
      color: "purple",
    },
    {
      title: "العملاء",
      value: formatNumber(stats.customersCount),
      description: "عملاء لديهم طلبات مسجلة",
      icon: Users,
      color: "green",
    },
  ];

  return (
    <div className={styles.dashboard}>
      <div className={styles.pageHeading}>
        <div>
          <span className={styles.eyebrow}>نظرة عامة</span>
          <h2>مرحبًا بك في لوحة التحكم 👋</h2>
          <p>
            تابع أداء متجرك وأدر عمليات البيع من مكان واحد.
          </p>
        </div>

        <Link href="/" className={styles.storeButton}>
          <span>زيارة المتجر</span>
          <ArrowUpLeft size={17} />
        </Link>
      </div>

      <section className={styles.statsGrid}>
        {statCards.map((card) => {
          const Icon = card.icon;

          return (
            <article className={styles.statCard} key={card.title}>
              <div className={styles.statTop}>
                <span>{card.title}</span>

                <div className={`${styles.statIcon} ${styles[card.color]}`}>
                  <Icon size={21} />
                </div>
              </div>

              <strong className={styles.statValue}>
                {card.value}
              </strong>

              <span className={styles.statDescription}>
                {card.description}
              </span>
            </article>
          );
        })}
      </section>

      <section className={styles.analyticsGrid}>
        <article className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h3>تحليل المبيعات</h3>
              <p>قيمة الطلبات غير الملغاة خلال آخر 7 أيام</p>
            </div>

            <div className={styles.panelIcon}>
              <ChartNoAxesCombined size={19} />
            </div>
          </div>

          <div className={styles.chart}>
            {orders.length === 0 ? (
              <div className={styles.chartEmpty}>
                <ChartNoAxesCombined size={35} />
                <strong>لا توجد بيانات مبيعات بعد</strong>
                <span>
                  سيظهر الرسم البياني هنا بمجرد تسجيل الطلبات.
                </span>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={chartData}
                  margin={{
                    top: 10,
                    right: 8,
                    left: 0,
                    bottom: 0,
                  }}
                >
                  <defs>
                    <linearGradient
                      id="salesGradient"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="0%"
                        stopColor="#2878d0"
                        stopOpacity={0.23}
                      />
                      <stop
                        offset="95%"
                        stopColor="#2878d0"
                        stopOpacity={0}
                      />
                    </linearGradient>
                  </defs>

                  <CartesianGrid
                    strokeDasharray="4 4"
                    vertical={false}
                    stroke="#edf0f5"
                  />

                  <XAxis
                    dataKey="label"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#8994a5", fontSize: 11 }}
                    dy={10}
                  />

                  <YAxis
                    orientation="right"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#8994a5", fontSize: 10 }}
                    width={42}
                  />

                  <Tooltip
                    contentStyle={{
                      border: "1px solid #e9edf3",
                      borderRadius: "12px",
                      fontFamily: "Alexandria, sans-serif",
                      fontSize: "12px",
                    }}
                    formatter={(value) => [
                      formatMoney(Number(value)),
                      "المبيعات",
                    ]}
                  />

                  <Area
                    type="monotone"
                    dataKey="sales"
                    stroke="#2878d0"
                    strokeWidth={3}
                    fill="url(#salesGradient)"
                    activeDot={{
                      r: 5,
                      stroke: "#fff",
                      strokeWidth: 2,
                    }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </article>

        <article className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h3>حالة الطلبات</h3>
              <p>توزيع الطلبات حسب حالتها الحالية</p>
            </div>

            <div className={styles.panelIcon}>
              <ClipboardList size={19} />
            </div>
          </div>

          <div className={styles.orderSummary}>
            <div className={styles.orderTotal}>
              <span>كل الطلبات</span>
              <strong>{formatNumber(stats.ordersCount)}</strong>
            </div>

            <div className={styles.statusRow}>
              <div className={styles.statusName}>
                <span className={styles.dotPending} />
                <span>قيد الانتظار</span>
              </div>
              <strong>{formatNumber(stats.pendingOrders)}</strong>
            </div>

            <div className={styles.statusRow}>
              <div className={styles.statusName}>
                <span className={styles.dotConfirmed} />
                <span>مؤكدة</span>
              </div>
              <strong>{formatNumber(stats.confirmedOrders)}</strong>
            </div>

            <div className={styles.statusRow}>
              <div className={styles.statusName}>
                <span className={styles.dotShipped} />
                <span>تم الشحن</span>
              </div>
              <strong>{formatNumber(stats.shippedOrders)}</strong>
            </div>

            <div className={styles.statusRow}>
              <div className={styles.statusName}>
                <span className={styles.dotDelivered} />
                <span>تم التوصيل</span>
              </div>
              <strong>{formatNumber(stats.deliveredOrders)}</strong>
            </div>

            <div className={styles.statusRow}>
              <div className={styles.statusName}>
                <span className={styles.dotCancelled} />
                <span>ملغاة</span>
              </div>
              <strong>{formatNumber(stats.cancelledOrders)}</strong>
            </div>
          </div>

          <Link href="/admin/orders" className={styles.textLink}>
            عرض جميع الطلبات
            <ArrowLeft size={15} />
          </Link>
        </article>
      </section>

      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h3>أحدث الطلبات</h3>
            <p>آخر الطلبات المسجلة في متجرك</p>
          </div>

          <Link href="/admin/orders" className={styles.viewAll}>
            عرض الكل
            <ArrowLeft size={15} />
          </Link>
        </div>

        {latestOrders.length === 0 ? (
          <div className={styles.emptyOrders}>
            <div className={styles.emptyIcon}>
              <ShoppingBag size={27} />
            </div>

            <strong>لا توجد طلبات حتى الآن</strong>

            <span>
              عندما يستقبل المتجر طلبات جديدة، ستظهر تفاصيلها هنا.
            </span>
          </div>
        ) : (
          <div className={styles.tableWrapper}>
            <table className={styles.ordersTable}>
              <thead>
                {table.getHeaderGroups().map((headerGroup) => (
                  <tr key={headerGroup.id}>
                    {headerGroup.headers.map((header) => (
                      <th key={header.id}>
                        {header.isPlaceholder
                          ? null
                          : flexRender(
                              header.column.columnDef.header,
                              header.getContext()
                            )}
                      </th>
                    ))}
                  </tr>
                ))}
              </thead>

              <tbody>
                {table.getRowModel().rows.map((row) => (
                  <tr key={row.id}>
                    {row.getVisibleCells().map((cell) => (
                      <td key={cell.id}>
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext()
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <div className={styles.bottomNote}>
        <TrendingUp size={16} />
        <span>
          يتم تحديث الإحصائيات تلقائيًا عند تغير بيانات الطلبات.
        </span>
      </div>
    </div>
  );
}
