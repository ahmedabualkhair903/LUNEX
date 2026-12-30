"use client";

import Image from "next/image";
import Link from "next/link";

import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { selectOrders } from "@/features/orders/ordersSlice";
import { cancelOrderAndRestock } from "@/features/orders/orderThunks";

import { useTranslation } from "@/hooks/useTranslation";
import type { LanguageCode } from "@/types/locale";

import styles from "./OrderDetailsContent.module.css";
import PriceDisplay from "./PriceDisplay";
import { getProductTranslation } from "@/data/productTranslations";
import { getTranslatedVariantName } from "@/lib/productVariants";

interface OrderDetailsContentProps {
  orderId: string;
}

const orderDetailsLabels: Record<
  LanguageCode,
  {
    notFound: string;
    backToOrders: string;
    successTitle: string;
    cancelledTitle: string;
    orderNumber: string;
    customerInfo: string;
    name: string;
    phone: string;
    email: string;
    city: string;
    address: string;
    products: string;
    quantity: string;
    orderSummary: string;
    paymentMethod: string;
    cash: string;
    card: string;
    orderDate: string;
    status: string;
    confirmed: string;
    pending: string;
    cancelled: string;
    total: string;
    shipping: string;
    cancelOrder: string;
    confirmCancel: string;
  }
> = {
  ar: {
    notFound: "لم يتم العثور على الطلب",
    backToOrders: "العودة إلى طلباتي",
    successTitle: "تم تأكيد الطلب بنجاح",
    cancelledTitle: "تم إلغاء هذا الطلب",
    orderNumber: "رقم الطلب",
    customerInfo: "بيانات العميل",
    name: "الاسم",
    phone: "الهاتف",
    email: "البريد الإلكتروني",
    city: "المدينة",
    address: "العنوان",
    products: "المنتجات",
    quantity: "الكمية",
    orderSummary: "ملخص الطلب",
    paymentMethod: "طريقة الدفع",
    cash: "الدفع عند الاستلام",
    card: "دفع إلكتروني تجريبي",
    orderDate: "تاريخ الطلب",
    status: "الحالة",
    confirmed: "تم التأكيد",
    pending: "قيد الانتظار",
    cancelled: "ملغي",
    total: "الإجمالي",
    shipping: "الشحن",
    cancelOrder: "إلغاء الطلب",
    confirmCancel: "هل أنت متأكد أنك تريد إلغاء هذا الطلب؟",
  },
  en: {
    notFound: "Order Not Found",
    backToOrders: "Back to My Orders",
    successTitle: "Order Confirmed Successfully",
    cancelledTitle: "This Order Has Been Cancelled",
    orderNumber: "Order Number",
    customerInfo: "Customer Information",
    name: "Name",
    phone: "Phone",
    email: "Email",
    city: "City",
    address: "Address",
    products: "Products",
    quantity: "Quantity",
    orderSummary: "Order Summary",
    paymentMethod: "Payment Method",
    cash: "Cash on Delivery",
    card: "Demo Online Payment",
    orderDate: "Order Date",
    status: "Status",
    confirmed: "Confirmed",
    pending: "Pending",
    cancelled: "Cancelled",
    total: "Total",
    shipping: "Shipping",
    cancelOrder: "Cancel Order",
    confirmCancel: "Are you sure you want to cancel this order?",
  },
  fr: {
    notFound: "Commande introuvable",
    backToOrders: "Retour à mes commandes",
    successTitle: "Commande confirmée avec succès",
    cancelledTitle: "Cette commande a été annulée",
    orderNumber: "Numéro de commande",
    customerInfo: "Informations client",
    name: "Nom",
    phone: "Téléphone",
    email: "E-mail",
    city: "Ville",
    address: "Adresse",
    products: "Produits",
    quantity: "Quantité",
    orderSummary: "Résumé de la commande",
    paymentMethod: "Mode de paiement",
    cash: "Paiement à la livraison",
    card: "Paiement en ligne démo",
    orderDate: "Date de commande",
    status: "Statut",
    confirmed: "Confirmée",
    pending: "En attente",
    cancelled: "Annulée",
    total: "Total",
    shipping: "Livraison",
    cancelOrder: "Annuler la commande",
    confirmCancel: "Voulez-vous vraiment annuler cette commande ?",
  },
  es: {
    notFound: "Pedido no encontrado",
    backToOrders: "Volver a mis pedidos",
    successTitle: "Pedido confirmado correctamente",
    cancelledTitle: "Este pedido ha sido cancelado",
    orderNumber: "Número de pedido",
    customerInfo: "Información del cliente",
    name: "Nombre",
    phone: "Teléfono",
    email: "Correo electrónico",
    city: "Ciudad",
    address: "Dirección",
    products: "Productos",
    quantity: "Cantidad",
    orderSummary: "Resumen del pedido",
    paymentMethod: "Método de pago",
    cash: "Pago contra entrega",
    card: "Pago electrónico de prueba",
    orderDate: "Fecha del pedido",
    status: "Estado",
    confirmed: "Confirmado",
    pending: "Pendiente",
    cancelled: "Cancelado",
    total: "Total",
    shipping: "Envío",
    cancelOrder: "Cancelar pedido",
    confirmCancel: "¿Seguro que quieres cancelar este pedido?",
  },
  de: {
    notFound: "Bestellung nicht gefunden",
    backToOrders: "Zurück zu meinen Bestellungen",
    successTitle: "Bestellung erfolgreich bestätigt",
    cancelledTitle: "Diese Bestellung wurde storniert",
    orderNumber: "Bestellnummer",
    customerInfo: "Kundeninformationen",
    name: "Name",
    phone: "Telefon",
    email: "E-Mail",
    city: "Stadt",
    address: "Adresse",
    products: "Produkte",
    quantity: "Menge",
    orderSummary: "Bestellübersicht",
    paymentMethod: "Zahlungsmethode",
    cash: "Nachnahme",
    card: "Demo-Onlinezahlung",
    orderDate: "Bestelldatum",
    status: "Status",
    confirmed: "Bestätigt",
    pending: "Ausstehend",
    cancelled: "Storniert",
    total: "Gesamt",
    shipping: "Versand",
    cancelOrder: "Bestellung stornieren",
    confirmCancel: "Möchtest du diese Bestellung wirklich stornieren?",
  },
  tr: {
    notFound: "Sipariş bulunamadı",
    backToOrders: "Siparişlerime geri dön",
    successTitle: "Sipariş başarıyla onaylandı",
    cancelledTitle: "Bu sipariş iptal edildi",
    orderNumber: "Sipariş numarası",
    customerInfo: "Müşteri bilgileri",
    name: "Ad",
    phone: "Telefon",
    email: "E-posta",
    city: "Şehir",
    address: "Adres",
    products: "Ürünler",
    quantity: "Adet",
    orderSummary: "Sipariş özeti",
    paymentMethod: "Ödeme yöntemi",
    cash: "Kapıda ödeme",
    card: "Deneme amaçlı çevrimiçi ödeme",
    orderDate: "Sipariş tarihi",
    status: "Durum",
    confirmed: "Onaylandı",
    pending: "Beklemede",
    cancelled: "İptal edildi",
    total: "Toplam",
    shipping: "Kargo",
    cancelOrder: "Siparişi iptal et",
    confirmCancel: "Bu siparişi iptal etmek istediğinizden emin misiniz?",
  },
  zh: {
    notFound: "未找到订单",
    backToOrders: "返回我的订单",
    successTitle: "订单已成功确认",
    cancelledTitle: "此订单已取消",
    orderNumber: "订单编号",
    customerInfo: "客户信息",
    name: "姓名",
    phone: "电话",
    email: "电子邮箱",
    city: "城市",
    address: "地址",
    products: "商品",
    quantity: "数量",
    orderSummary: "订单摘要",
    paymentMethod: "支付方式",
    cash: "货到付款",
    card: "模拟在线支付",
    orderDate: "下单日期",
    status: "状态",
    confirmed: "已确认",
    pending: "待处理",
    cancelled: "已取消",
    total: "总计",
    shipping: "运费",
    cancelOrder: "取消订单",
    confirmCancel: "确定要取消此订单吗？",
  },
  ja: {
    notFound: "注文が見つかりません",
    backToOrders: "注文一覧に戻る",
    successTitle: "注文が正常に確定しました",
    cancelledTitle: "この注文はキャンセルされました",
    orderNumber: "注文番号",
    customerInfo: "お客様情報",
    name: "氏名",
    phone: "電話番号",
    email: "メールアドレス",
    city: "市区町村",
    address: "住所",
    products: "商品",
    quantity: "数量",
    orderSummary: "注文概要",
    paymentMethod: "お支払い方法",
    cash: "代金引換",
    card: "オンライン決済デモ",
    orderDate: "注文日",
    status: "ステータス",
    confirmed: "確定済み",
    pending: "保留中",
    cancelled: "キャンセル済み",
    total: "合計",
    shipping: "送料",
    cancelOrder: "注文をキャンセル",
    confirmCancel: "この注文をキャンセルしてもよろしいですか？",
  },
  pt: {
    notFound: "Pedido não encontrado",
    backToOrders: "Voltar aos meus pedidos",
    successTitle: "Pedido confirmado com sucesso",
    cancelledTitle: "Este pedido foi cancelado",
    orderNumber: "Número do pedido",
    customerInfo: "Informações do cliente",
    name: "Nome",
    phone: "Telefone",
    email: "E-mail",
    city: "Cidade",
    address: "Endereço",
    products: "Produtos",
    quantity: "Quantidade",
    orderSummary: "Resumo do pedido",
    paymentMethod: "Método de pagamento",
    cash: "Pagamento na entrega",
    card: "Pagamento online de demonstração",
    orderDate: "Data do pedido",
    status: "Estado",
    confirmed: "Confirmado",
    pending: "Pendente",
    cancelled: "Cancelado",
    total: "Total",
    shipping: "Frete",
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

export default function OrderDetailsContent({
  orderId,
}: OrderDetailsContentProps) {
  const dispatch = useAppDispatch();
  const orders = useAppSelector(selectOrders);
  const order = orders.find((item) => item.id === orderId);

  const { t, language } = useTranslation();
  const labels = orderDetailsLabels[language];

  const handleCancelOrder = () => {
    if (!order || order.status === "cancelled") return;

    const confirmed = window.confirm(labels.confirmCancel);

    if (!confirmed) return;

    dispatch(cancelOrderAndRestock(order.id));
  };

  if (!order) {
    return (
      <div className={styles.empty}>
        <h2>{labels.notFound}</h2>

        <Link href="/orders">
          {labels.backToOrders}
        </Link>
      </div>
    );
  }

  const isCancelled = order.status === "cancelled";

  const statusLabel = isCancelled
    ? labels.cancelled
    : order.status === "confirmed"
      ? labels.confirmed
      : labels.pending;

  return (
    <section className={styles.container}>
      <div
        className={`${styles.success} ${
          isCancelled ? styles.cancelledSuccess : ""
        }`}
      >
        <span>{isCancelled ? "×" : "✓"}</span>

        <h2>
          {isCancelled ? labels.cancelledTitle : labels.successTitle}
        </h2>

        <p>
          {labels.orderNumber}: {order.id}
        </p>
      </div>

      <div className={styles.section}>
        <h3>{labels.customerInfo}</h3>

        <p>{labels.name}: {order.customer.name}</p>
        <p>{labels.phone}: {order.customer.phone}</p>
        <p>{labels.email}: {order.customer.email}</p>
        <p>{labels.city}: {order.customer.city}</p>
        <p>{labels.address}: {order.customer.address}</p>
      </div>

      <div className={styles.section}>
        <h3>{labels.products}</h3>

        {order.items.map((item, index) => (
          <div
            className={styles.item}
            key={`${item.product.id}-${index}`}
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
                <strong>
                  {getProductTranslation(item.product, language).name}
                </strong>

                <p>
                  {labels.quantity}: {item.quantity}
                </p>

                {Object.entries(item.selectedVariants ?? {}).map(
                  ([name, value]) => (
                    <p key={name}>
                      {getTranslatedVariantName(name, t.size)}: {value}
                    </p>
                  )
                )}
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

      <div className={styles.section}>
        <h3>{labels.orderSummary}</h3>

        <p>
          {labels.paymentMethod}:{" "}
          {order.paymentMethod === "cash"
            ? labels.cash
            : labels.card}
        </p>

        <p>
          {labels.orderDate}:{" "}
          {new Date(order.createdAt).toLocaleDateString(
            dateLocales[language]
          )}
        </p>

        <p>
          {labels.status}:{" "}
          <span
            className={
              isCancelled ? styles.cancelledText : undefined
            }
          >
            {statusLabel}
          </span>
        </p>

        <p>
          {labels.shipping}:{" "}
          <PriceDisplay
            amount={order.shippingFeeUSD ?? 0}
            sourceCurrency="USD"
          />
        </p>

        <strong className={styles.total}>
          {labels.total}:{" "}
          <PriceDisplay
            amount={order.totalUSD ?? order.subtotal}
            sourceCurrency="USD"
          />
        </strong>
      </div>

      <div className={styles.actions}>
        <Link href="/orders" className={styles.backButton}>
          {labels.backToOrders}
        </Link>

        {!isCancelled && (
          <button
            type="button"
            className={styles.cancelButton}
            onClick={handleCancelOrder}
          >
            {labels.cancelOrder}
          </button>
        )}
      </div>
    </section>
  );
}