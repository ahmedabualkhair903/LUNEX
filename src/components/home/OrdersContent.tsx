
"use client";

import Image from "next/image";
import Link from "next/link";

import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { selectOrders } from "@/features/orders/ordersSlice";
import { cancelOrderAndRestock } from "@/features/orders/orderThunks";

import { useTranslation } from "@/hooks/useTranslation";
import type { LanguageCode } from "@/types/locale";

import styles from "./OrdersContent.module.css";
import PriceDisplay from "./PriceDisplay";
import { getProductTranslation } from "@/data/productTranslations";
import { getTranslatedVariantName } from "@/lib/productVariants";

const orderLabels: Record<
  LanguageCode,
  {
    emptyTitle: string;
    emptyDescription: string;
    orderNumber: string;
    confirmed: string;
    pending: string;
    cancelled: string;
    quantity: string;
    paymentMethod: string;
    cash: string;
    card: string;
    total: string;
    viewDetails: string;
    cancelOrder: string;
    confirmCancel: string;
  }
> = {
  ar: {
    emptyTitle: "لا توجد طلبات حتى الآن",
    emptyDescription: "عندما تقوم بإتمام طلب، سيظهر هنا.",
    orderNumber: "طلب رقم",
    confirmed: "تم التأكيد",
    pending: "قيد الانتظار",
    cancelled: "تم إلغاء الطلب",
    quantity: "الكمية",
    paymentMethod: "طريقة الدفع",
    cash: "الدفع عند الاستلام",
    card: "دفع إلكتروني تجريبي",
    total: "الإجمالي",
    viewDetails: "عرض تفاصيل الطلب",
    cancelOrder: "إلغاء الطلب",
    confirmCancel: "هل أنت متأكد أنك تريد إلغاء هذا الطلب؟",
  },
  en: {
    emptyTitle: "No orders yet",
    emptyDescription: "Your orders will appear here once you place one.",
    orderNumber: "Order",
    confirmed: "Confirmed",
    pending: "Pending",
    cancelled: "Cancelled",
    quantity: "Quantity",
    paymentMethod: "Payment Method",
    cash: "Cash on Delivery",
    card: "Demo Online Payment",
    total: "Total",
    viewDetails: "View Order Details",
    cancelOrder: "Cancel Order",
    confirmCancel: "Are you sure you want to cancel this order?",
  },
  fr: {
    emptyTitle: "Aucune commande pour le moment",
    emptyDescription: "Vos commandes apparaîtront ici après validation.",
    orderNumber: "Commande",
    confirmed: "Confirmée",
    pending: "En attente",
    cancelled: "Annulée",
    quantity: "Quantité",
    paymentMethod: "Mode de paiement",
    cash: "Paiement à la livraison",
    card: "Paiement en ligne démo",
    total: "Total",
    viewDetails: "Voir les détails",
    cancelOrder: "Annuler la commande",
    confirmCancel: "Voulez-vous vraiment annuler cette commande ?",
  },
  es: {
    emptyTitle: "Todavía no hay pedidos",
    emptyDescription: "Tus pedidos aparecerán aquí cuando realices uno.",
    orderNumber: "Pedido",
    confirmed: "Confirmado",
    pending: "Pendiente",
    cancelled: "Cancelado",
    quantity: "Cantidad",
    paymentMethod: "Método de pago",
    cash: "Pago contra entrega",
    card: "Pago electrónico de prueba",
    total: "Total",
    viewDetails: "Ver detalles del pedido",
    cancelOrder: "Cancelar pedido",
    confirmCancel: "¿Seguro que quieres cancelar este pedido?",
  },
  de: {
    emptyTitle: "Noch keine Bestellungen",
    emptyDescription: "Deine Bestellungen werden hier angezeigt.",
    orderNumber: "Bestellung",
    confirmed: "Bestätigt",
    pending: "Ausstehend",
    cancelled: "Storniert",
    quantity: "Menge",
    paymentMethod: "Zahlungsmethode",
    cash: "Nachnahme",
    card: "Demo-Onlinezahlung",
    total: "Gesamt",
    viewDetails: "Bestelldetails ansehen",
    cancelOrder: "Bestellung stornieren",
    confirmCancel: "Möchtest du diese Bestellung wirklich stornieren?",
  },
  tr: {
    emptyTitle: "Henüz sipariş yok",
    emptyDescription: "Sipariş verdiğinizde burada görünecektir.",
    orderNumber: "Sipariş",
    confirmed: "Onaylandı",
    pending: "Beklemede",
    cancelled: "İptal edildi",
    quantity: "Adet",
    paymentMethod: "Ödeme yöntemi",
    cash: "Kapıda ödeme",
    card: "Deneme amaçlı çevrimiçi ödeme",
    total: "Toplam",
    viewDetails: "Sipariş detaylarını görüntüle",
    cancelOrder: "Siparişi iptal et",
    confirmCancel: "Bu siparişi iptal etmek istediğinizden emin misiniz?",
  },
  zh: {
    emptyTitle: "暂无订单",
    emptyDescription: "下单后，您的订单将显示在这里。",
    orderNumber: "订单",
    confirmed: "已确认",
    pending: "待处理",
    cancelled: "已取消",
    quantity: "数量",
    paymentMethod: "支付方式",
    cash: "货到付款",
    card: "模拟在线支付",
    total: "总计",
    viewDetails: "查看订单详情",
    cancelOrder: "取消订单",
    confirmCancel: "确定要取消此订单吗？",
  },
  ja: {
    emptyTitle: "注文はまだありません",
    emptyDescription: "注文すると、ここに表示されます。",
    orderNumber: "注文",
    confirmed: "確定済み",
    pending: "保留中",
    cancelled: "キャンセル済み",
    quantity: "数量",
    paymentMethod: "お支払い方法",
    cash: "代金引換",
    card: "オンライン決済デモ",
    total: "合計",
    viewDetails: "注文詳細を見る",
    cancelOrder: "注文をキャンセル",
    confirmCancel: "この注文をキャンセルしてもよろしいですか？",
  },
  pt: {
    emptyTitle: "Ainda não há pedidos",
    emptyDescription: "Seus pedidos aparecerão aqui quando fizer um pedido.",
    orderNumber: "Pedido",
    confirmed: "Confirmado",
    pending: "Pendente",
    cancelled: "Cancelado",
    quantity: "Quantidade",
    paymentMethod: "Método de pagamento",
    cash: "Pagamento na entrega",
    card: "Pagamento online de demonstração",
    total: "Total",
    viewDetails: "Ver detalhes do pedido",
    cancelOrder: "Cancelar pedido",
    confirmCancel: "Tem certeza de que deseja cancelar este pedido?",
  },
};

const dateLocales: Record<LanguageCode, string> = {
  ar: "ar-EG",
  en: "en-US",
  fr: "fr-FR",
  es: "es-ES",
  de: "de-DE",
  tr: "tr-TR",
  zh: "zh-CN",
  ja: "ja-JP",
  pt: "pt-PT",
};

export default function OrdersContent() {
  const dispatch = useAppDispatch();
  const orders = useAppSelector(selectOrders);

  const { t, language } = useTranslation();
  const labels = orderLabels[language];

  const handleCancelOrder = (orderId: string) => {
    const confirmed = window.confirm(labels.confirmCancel);

    if (!confirmed) return;

    dispatch(cancelOrderAndRestock(orderId));
  };

  if (orders.length === 0) {
    return (
      <div className={styles.empty}>
        <h2>{labels.emptyTitle}</h2>

        <p>{labels.emptyDescription}</p>

        <Link href="/products" className={styles.button}>
          {t.products}
        </Link>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      {orders.map((order) => {
        const isCancelled = order.status === "cancelled";

        const statusLabel = isCancelled
          ? labels.cancelled
          : order.status === "confirmed"
            ? labels.confirmed
            : labels.pending;

        return (
          <article key={order.id} className={styles.order}>
            <div className={styles.header}>
              <div>
                <h2>
                  {labels.orderNumber} {order.id}
                </h2>

                <p>
                  {new Date(order.createdAt).toLocaleDateString(
                    dateLocales[language]
                  )}
                </p>
              </div>

              <span
                className={`${styles.status} ${
                  isCancelled ? styles.cancelledStatus : ""
                }`}
              >
                {statusLabel}
              </span>
            </div>

            <div className={styles.items}>
              {order.items.map((item, index) => (
                <div
                  key={`${item.product.id}-${index}`}
                  className={styles.item}
                >
                  <div className={styles.productInfo}>
                    <div className={styles.productImage}>
                      <Image
                        src={item.product.images[0].url}
                        alt={getProductTranslation(item.product, language).name}
                        fill
                        sizes="65px"
                      />
                    </div>

                    <div className={styles.productDetails}>
                      <h3>
                        {getProductTranslation(item.product, language).name}
                      </h3>

                      {Object.entries(item.selectedVariants).map(
                        ([name, value]) => (
                          <p key={name}>
                            {getTranslatedVariantName(name, t.size)}: {value}
                          </p>
                        )
                      )}

                      <small>
                        {labels.quantity}: {item.quantity}
                      </small>
                    </div>
                  </div>

                  <strong>
                    <PriceDisplay
                      amount={item.product.price * item.quantity}
                      sourceCurrency={item.product.currency}
                    />
                  </strong>
                </div>
              ))}
            </div>

            <div className={styles.footer}>
              <span>
                {labels.paymentMethod}:{" "}
                {order.paymentMethod === "cash"
                  ? labels.cash
                  : labels.card}
              </span>

              <strong>
                {labels.total}:{" "}
                <PriceDisplay
                  amount={order.totalUSD ?? order.subtotal}
                  sourceCurrency="USD"
                />
              </strong>
            </div>

            <div className={styles.orderActions}>
              <Link href={`/orders/${order.id}`}>
                {labels.viewDetails}
              </Link>

              {!isCancelled && (
                <button
                  type="button"
                  className={styles.cancelButton}
                  onClick={() => handleCancelOrder(order.id)}
                >
                  {labels.cancelOrder}
                </button>
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
}
