
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  ChartNoAxesCombined,
  ShoppingBag,
  Wallet,
  TrendingUp,
} from "lucide-react";

import { useAppSelector } from "@/store/hooks";
import { selectOrders } from "@/features/orders/ordersSlice";

import styles from "./Reports.module.css";

type ChartDay = {
  day: string;
  sales: number;
  count: number;
};

export default function AdminReportsPage() {
  const orders = useAppSelector(selectOrders);

  const [chartData, setChartData] = useState<ChartDay[]>([]);

  useEffect(() => {
    Promise.resolve().then(() => {
      const today = new Date();

      const validOrders = orders.filter(
        (order) => order.status !== "cancelled"
      );

      const days: ChartDay[] = Array.from(
        { length: 7 },
        (_, index) => {
          const date = new Date(today);
          date.setHours(0, 0, 0, 0);
          date.setDate(today.getDate() - (6 - index));

          const nextDate = new Date(date);
          nextDate.setDate(date.getDate() + 1);

          const dayOrders = validOrders.filter((order) => {
            const orderDate = new Date(order.createdAt);

            return orderDate >= date && orderDate < nextDate;
          });

          return {
            day: date.toLocaleDateString("ar-EG", {
              weekday: "short",
            }),
            sales: dayOrders.reduce(
              (sum, order) => sum + order.subtotal,
              0
            ),
            count: dayOrders.length,
          };
        }
      );

      setChartData(days);
    });
  }, [orders]);

  const report = useMemo(() => {
    const validOrders = orders.filter(
      (order) => order.status !== "cancelled"
    );

    const totalSales = validOrders.reduce(
      (sum, order) => sum + order.subtotal,
      0
    );

    const averageOrder =
      validOrders.length > 0 ? totalSales / validOrders.length : 0;

    const paymentCash = validOrders.filter(
      (order) => order.paymentMethod === "cash"
    ).length;

    const paymentCard = validOrders.filter(
      (order) => order.paymentMethod === "card"
    ).length;

    return {
      totalSales,
      totalOrders: validOrders.length,
      averageOrder,
      paymentCash,
      paymentCard,
      pending: orders.filter(
        (order) => order.status === "pending"
      ).length,
      confirmed: orders.filter(
        (order) => order.status === "confirmed"
      ).length,
      cancelled: orders.filter(
        (order) => order.status === "cancelled"
      ).length,
    };
  }, [orders]);

  return (
    <main className={styles.page}>
      <header className={styles.heading}>
        <div>
          <span className={styles.eyebrow}>إدارة المتجر</span>
          <h1>التقارير والتحليلات</h1>
          <p>نظرة عامة على أداء المبيعات والطلبات المسجلة.</p>
        </div>
      </header>

      <section className={styles.stats}>
        <article className={styles.statCard}>
          <div className={styles.icon}>
            <Wallet size={21} />
          </div>
          <span>إجمالي المبيعات</span>
          <strong>${report.totalSales.toFixed(2)}</strong>
          <small>باستثناء الطلبات الملغاة</small>
        </article>

        <article className={styles.statCard}>
          <div className={styles.icon}>
            <ShoppingBag size={21} />
          </div>
          <span>الطلبات الفعالة</span>
          <strong>{report.totalOrders}</strong>
          <small>الطلبات غير الملغاة</small>
        </article>

        <article className={styles.statCard}>
          <div className={styles.icon}>
            <TrendingUp size={21} />
          </div>
          <span>متوسط قيمة الطلب</span>
          <strong>${report.averageOrder.toFixed(2)}</strong>
          <small>متوسط قيمة الطلب الفعال</small>
        </article>
      </section>

      <section className={styles.chartCard}>
        <div className={styles.sectionHeading}>
          <div>
            <h2>المبيعات خلال آخر 7 أيام</h2>
            <p>قيمة الطلبات المسجلة يوميًا بالدولار.</p>
          </div>
          <div className={styles.chartIcon}>
            <ChartNoAxesCombined size={21} />
          </div>
        </div>

        <div className={styles.chart}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{ top: 15, right: 5, left: 5, bottom: 5 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#edf0f5"
              />
              <XAxis
                dataKey="day"
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                width={55}
                tickFormatter={(value: number) => `$${value}`}
              />
              <Tooltip
                formatter={(value) => [
                  `$${Number(value ?? 0).toFixed(2)}`,
                  "المبيعات",
                ]}
                labelFormatter={(label) => `اليوم: ${label}`}
              />
              <Bar
                dataKey="sales"
                fill="#2878d0"
                radius={[7, 7, 0, 0]}
                maxBarSize={45}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className={styles.bottomGrid}>
        <article className={styles.summaryCard}>
          <h2>حالات الطلبات</h2>
          <p>توزيع الطلبات حسب حالتها الحالية.</p>

          <div className={styles.summaryRow}>
            <span>
              <i className={styles.pendingDot} /> قيد الانتظار
            </span>
            <strong>{report.pending}</strong>
          </div>

          <div className={styles.summaryRow}>
            <span>
              <i className={styles.confirmedDot} /> مؤكدة
            </span>
            <strong>{report.confirmed}</strong>
          </div>

          <div className={styles.summaryRow}>
            <span>
              <i className={styles.cancelledDot} /> ملغاة
            </span>
            <strong>{report.cancelled}</strong>
          </div>
        </article>

        <article className={styles.summaryCard}>
          <h2>طرق الدفع</h2>
          <p>عدد الطلبات حسب طريقة الدفع.</p>

          <div className={styles.summaryRow}>
            <span>الدفع نقدًا</span>
            <strong>{report.paymentCash}</strong>
          </div>

          <div className={styles.summaryRow}>
            <span>الدفع بالبطاقة</span>
            <strong>{report.paymentCard}</strong>
          </div>

          <div className={styles.summaryRow}>
            <span>إجمالي الطلبات</span>
            <strong>{report.totalOrders}</strong>
          </div>
        </article>
      </section>
    </main>
  );
}
