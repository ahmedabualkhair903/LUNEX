
"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";

import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { placeOrder } from "@/features/orders/orderThunks";
import type { Order } from "@/types/order";

import {
  selectCartItems,
  selectCartTotalPrice,
  clearCart,
} from "@/features/cart/cartSlice";

import { useTranslation } from "@/hooks/useTranslation";
import type { LanguageCode } from "@/types/locale";

import styles from "./CheckoutForm.module.css";
import PriceDisplay from "./PriceDisplay";
import { getProductTranslation } from "@/data/productTranslations";
import { getTranslatedVariantName } from "@/lib/productVariants";
import { selectStoreSettings } from "@/features/storeSettings/storeSettingsSlice";
import { convertCurrency } from "@/lib/currency";

type PaymentMethod = "cash" | "card";

const checkoutLabels: Record<LanguageCode, {
  title: string;
  subtitle: string;
  stepInfo: string;
  stepAddress: string;
  stepPayment: string;
  customerInfo: string;
  fullName: string;
  namePlaceholder: string;
  phone: string;
  email: string;
  deliveryAddress: string;
  city: string;
  cityPlaceholder: string;
  detailedAddress: string;
  addressPlaceholder: string;
  paymentMethod: string;
  cash: string;
  cashDescription: string;
  card: string;
  cardDescription: string;
  orderSummary: string;
  quantity: string;
  productsCount: string;
  demoNotice: string;
  confirmOrder: string;
  successTitle: string;
  successDescription: string;
  orderNumber: string;
  viewOrder: string;
  emptyDescription: string;
  paymentSimulation: string;
  secureNote: string;
  subtotal: string;
  shipping: string;
  freeShipping: string;
  ordersClosedTitle: string;
  ordersClosedDescription: string;
}> = {
  ar: {
    title: "إتمام الشراء",
    subtitle: "خطوات بسيطة تفصلك عن استلام طلبك.",
    stepInfo: "بيانات العميل",
    stepAddress: "عنوان التوصيل",
    stepPayment: "الدفع والتأكيد",
    customerInfo: "بيانات العميل",
    fullName: "الاسم بالكامل",
    namePlaceholder: "أدخل اسمك بالكامل",
    phone: "رقم الهاتف",
    email: "البريد الإلكتروني",
    deliveryAddress: "عنوان التوصيل",
    city: "المدينة",
    cityPlaceholder: "المدينة",
    detailedAddress: "العنوان بالتفصيل",
    addressPlaceholder: "الشارع، رقم المبنى، الدور، علامة مميزة...",
    paymentMethod: "طريقة الدفع",
    cash: "الدفع عند الاستلام",
    cashDescription: "ادفع عند وصول طلبك.",
    card: "الدفع الإلكتروني التجريبي",
    cardDescription: "محاكاة فقط، بدون إدخال بيانات بطاقة.",
    orderSummary: "ملخص الطلب",
    quantity: "الكمية",
    productsCount: "عدد المنتجات",
    demoNotice: "هذه تجربة واجهة فقط. لن يتم تحصيل أي أموال أو إرسال طلب حقيقي.",
    confirmOrder: "تأكيد الطلب",
    successTitle: "تم تأكيد طلبك بنجاح!",
    successDescription: "شكرًا لثقتك بنا. تم تسجيل طلبك التجريبي.",
    orderNumber: "رقم الطلب",
    viewOrder: "عرض تفاصيل الطلب",
    emptyDescription: "أضف منتجات إلى السلة قبل إتمام الطلب.",
    paymentSimulation: "محاكاة فقط",
    secureNote: "بياناتك تستخدم لإتمام الطلب التجريبي فقط.",
    subtotal: "إجمالي المنتجات",
    shipping: "الشحن",
    freeShipping: "مجاني",
    ordersClosedTitle: "استقبال الطلبات متوقف حاليًا",
    ordersClosedDescription: "نعتذر عن ذلك. المتجر لا يستقبل طلبات جديدة في الوقت الحالي. يرجى المحاولة مرة أخرى لاحقًا.",
  },
  en: {
    title: "Checkout",
    subtitle: "Just a few simple steps to receive your order.",
    stepInfo: "Customer",
    stepAddress: "Delivery",
    stepPayment: "Payment",
    customerInfo: "Customer Information",
    fullName: "Full Name",
    namePlaceholder: "Enter your full name",
    phone: "Phone Number",
    email: "Email Address",
    deliveryAddress: "Delivery Address",
    city: "City",
    cityPlaceholder: "City",
    detailedAddress: "Full Address",
    addressPlaceholder: "Street, building number, floor, landmark...",
    paymentMethod: "Payment Method",
    cash: "Cash on Delivery",
    cashDescription: "Pay when your order arrives.",
    card: "Demo Online Payment",
    cardDescription: "Simulation only, no card details required.",
    orderSummary: "Order Summary",
    quantity: "Quantity",
    productsCount: "Total Items",
    demoNotice: "Demo interface only. No payment will be charged and no real order will be sent.",
    confirmOrder: "Confirm Order",
    successTitle: "Your order has been confirmed!",
    successDescription: "Thank you for trusting us. Your demo order has been registered.",
    orderNumber: "Order Number",
    viewOrder: "View Order Details",
    emptyDescription: "Add products to your cart before checkout.",
    paymentSimulation: "Simulation only",
    secureNote: "Your information is used for this demo order only.",
    subtotal: "Products subtotal",
    shipping: "Shipping",
    freeShipping: "Free",
    ordersClosedTitle: "Orders are currently closed",
    ordersClosedDescription: "Sorry, the store is not accepting new orders right now. Please try again later.",
  },
  fr: {
    title: "Finaliser la commande",
    subtitle: "Quelques étapes simples pour recevoir votre commande.",
    stepInfo: "Client",
    stepAddress: "Livraison",
    stepPayment: "Paiement",
    customerInfo: "Informations client",
    fullName: "Nom complet",
    namePlaceholder: "Entrez votre nom complet",
    phone: "Numéro de téléphone",
    email: "Adresse e-mail",
    deliveryAddress: "Adresse de livraison",
    city: "Ville",
    cityPlaceholder: "Ville",
    detailedAddress: "Adresse détaillée",
    addressPlaceholder: "Rue, numéro du bâtiment, étage, repère...",
    paymentMethod: "Mode de paiement",
    cash: "Paiement à la livraison",
    cashDescription: "Payez à la réception de votre commande.",
    card: "Paiement en ligne démo",
    cardDescription: "Simulation uniquement, sans données bancaires.",
    orderSummary: "Résumé de la commande",
    quantity: "Quantité",
    productsCount: "Nombre d'articles",
    demoNotice: "Interface de démonstration uniquement. Aucun paiement ni commande réelle.",
    confirmOrder: "Confirmer la commande",
    successTitle: "Votre commande est confirmée !",
    successDescription: "Merci de votre confiance. Votre commande démo est enregistrée.",
    orderNumber: "Numéro de commande",
    viewOrder: "Voir les détails",
    emptyDescription: "Ajoutez des produits à votre panier avant de commander.",
    paymentSimulation: "Simulation uniquement",
    secureNote: "Vos informations sont utilisées uniquement pour cette démo.",
    subtotal: "Sous-total des produits",
    shipping: "Livraison",
    freeShipping: "Gratuit",
    ordersClosedTitle: "Les commandes sont temporairement fermées",
    ordersClosedDescription: "Désolé, le magasin n'accepte pas de nouvelles commandes pour le moment. Veuillez réessayer plus tard.",
  },
  es: {
    title: "Finalizar compra",
    subtitle: "Solo unos pasos para recibir tu pedido.",
    stepInfo: "Cliente",
    stepAddress: "Entrega",
    stepPayment: "Pago",
    customerInfo: "Información del cliente",
    fullName: "Nombre completo",
    namePlaceholder: "Introduce tu nombre completo",
    phone: "Número de teléfono",
    email: "Correo electrónico",
    deliveryAddress: "Dirección de entrega",
    city: "Ciudad",
    cityPlaceholder: "Ciudad",
    detailedAddress: "Dirección detallada",
    addressPlaceholder: "Calle, número, piso, punto de referencia...",
    paymentMethod: "Método de pago",
    cash: "Pago contra entrega",
    cashDescription: "Paga cuando llegue tu pedido.",
    card: "Pago electrónico de prueba",
    cardDescription: "Solo simulación, sin datos de tarjeta.",
    orderSummary: "Resumen del pedido",
    quantity: "Cantidad",
    productsCount: "Total de artículos",
    demoNotice: "Solo es una demostración. No se realizará ningún cobro ni pedido real.",
    confirmOrder: "Confirmar pedido",
    successTitle: "¡Tu pedido ha sido confirmado!",
    successDescription: "Gracias por confiar en nosotros. Tu pedido de prueba está registrado.",
    orderNumber: "Número de pedido",
    viewOrder: "Ver detalles del pedido",
    emptyDescription: "Añade productos al carrito antes de finalizar la compra.",
    paymentSimulation: "Solo simulación",
    secureNote: "Tu información se utiliza únicamente para este pedido de prueba.",
    subtotal: "Subtotal de productos",
    shipping: "Envío",
    freeShipping: "Gratis",
    ordersClosedTitle: "Los pedidos están cerrados temporalmente",
    ordersClosedDescription: "Lo sentimos, la tienda no acepta nuevos pedidos en este momento. Inténtalo de nuevo más tarde.",
  },
  de: {
    title: "Kasse",
    subtitle: "Nur wenige Schritte bis zu deiner Bestellung.",
    stepInfo: "Kunde",
    stepAddress: "Lieferung",
    stepPayment: "Zahlung",
    customerInfo: "Kundeninformationen",
    fullName: "Vollständiger Name",
    namePlaceholder: "Gib deinen vollständigen Namen ein",
    phone: "Telefonnummer",
    email: "E-Mail-Adresse",
    deliveryAddress: "Lieferadresse",
    city: "Stadt",
    cityPlaceholder: "Stadt",
    detailedAddress: "Detaillierte Adresse",
    addressPlaceholder: "Straße, Hausnummer, Etage, Orientierungspunkt...",
    paymentMethod: "Zahlungsmethode",
    cash: "Nachnahme",
    cashDescription: "Bezahle bei Erhalt deiner Bestellung.",
    card: "Demo-Onlinezahlung",
    cardDescription: "Nur Simulation, keine Kartendaten erforderlich.",
    orderSummary: "Bestellübersicht",
    quantity: "Menge",
    productsCount: "Artikel insgesamt",
    demoNotice: "Nur eine Demo-Oberfläche. Es erfolgt keine Zahlung und keine echte Bestellung.",
    confirmOrder: "Bestellung bestätigen",
    successTitle: "Deine Bestellung wurde bestätigt!",
    successDescription: "Vielen Dank für dein Vertrauen. Deine Demo-Bestellung wurde registriert.",
    orderNumber: "Bestellnummer",
    viewOrder: "Bestelldetails ansehen",
    emptyDescription: "Füge Produkte zum Warenkorb hinzu, bevor du bestellst.",
    paymentSimulation: "Nur Simulation",
    secureNote: "Deine Daten werden nur für diese Demo-Bestellung verwendet.",
    subtotal: "Zwischensumme",
    shipping: "Versand",
    freeShipping: "Kostenlos",
    ordersClosedTitle: "Bestellungen sind derzeit geschlossen",
    ordersClosedDescription: "Der Shop nimmt derzeit keine neuen Bestellungen an. Bitte versuche es später erneut.",
  },
  tr: {
    title: "Ödeme",
    subtitle: "Siparişinizi almak için sadece birkaç adım.",
    stepInfo: "Müşteri",
    stepAddress: "Teslimat",
    stepPayment: "Ödeme",
    customerInfo: "Müşteri bilgileri",
    fullName: "Ad Soyad",
    namePlaceholder: "Adınızı ve soyadınızı girin",
    phone: "Telefon numarası",
    email: "E-posta adresi",
    deliveryAddress: "Teslimat adresi",
    city: "Şehir",
    cityPlaceholder: "Şehir",
    detailedAddress: "Açık adres",
    addressPlaceholder: "Sokak, bina numarası, kat, tarif...",
    paymentMethod: "Ödeme yöntemi",
    cash: "Kapıda ödeme",
    cashDescription: "Siparişiniz ulaştığında ödeme yapın.",
    card: "Deneme amaçlı çevrimiçi ödeme",
    cardDescription: "Yalnızca simülasyon, kart bilgisi gerekmez.",
    orderSummary: "Sipariş özeti",
    quantity: "Adet",
    productsCount: "Toplam ürün",
    demoNotice: "Bu yalnızca bir demo arayüzüdür. Gerçek ödeme veya sipariş yapılmaz.",
    confirmOrder: "Siparişi onayla",
    successTitle: "Siparişiniz onaylandı!",
    successDescription: "Bize güvendiğiniz için teşekkürler. Deneme siparişiniz kaydedildi.",
    orderNumber: "Sipariş numarası",
    viewOrder: "Sipariş detaylarını görüntüle",
    emptyDescription: "Siparişi tamamlamadan önce sepetinize ürün ekleyin.",
    paymentSimulation: "Yalnızca simülasyon",
    secureNote: "Bilgileriniz yalnızca bu demo sipariş için kullanılır.",
    subtotal: "Ürünler toplamı",
    shipping: "Kargo",
    freeShipping: "Ücretsiz",
    ordersClosedTitle: "Sipariş alımı şu anda kapalı",
    ordersClosedDescription: "Mağaza şu anda yeni sipariş kabul etmiyor. Lütfen daha sonra tekrar deneyin.",
  },
  zh: {
    title: "结账",
    subtitle: "只需几个简单步骤即可完成订单。",
    stepInfo: "客户",
    stepAddress: "配送",
    stepPayment: "付款",
    customerInfo: "客户信息",
    fullName: "姓名",
    namePlaceholder: "请输入您的姓名",
    phone: "电话号码",
    email: "电子邮箱",
    deliveryAddress: "配送地址",
    city: "城市",
    cityPlaceholder: "城市",
    detailedAddress: "详细地址",
    addressPlaceholder: "街道、门牌号、楼层、地标...",
    paymentMethod: "支付方式",
    cash: "货到付款",
    cashDescription: "收到商品时付款。",
    card: "模拟在线支付",
    cardDescription: "仅供模拟，无需输入银行卡信息。",
    orderSummary: "订单摘要",
    quantity: "数量",
    productsCount: "商品总数",
    demoNotice: "这只是演示界面，不会收取费用或发送真实订单。",
    confirmOrder: "确认订单",
    successTitle: "订单确认成功！",
    successDescription: "感谢您的信任。您的模拟订单已登记。",
    orderNumber: "订单编号",
    viewOrder: "查看订单详情",
    emptyDescription: "请先将商品添加到购物车再结账。",
    paymentSimulation: "仅供模拟",
    secureNote: "您的信息仅用于此演示订单。",
    subtotal: "商品小计",
    shipping: "运费",
    freeShipping: "免费",
    ordersClosedTitle: "目前暂停接收订单",
    ordersClosedDescription: "抱歉，商店目前不接受新订单，请稍后再试。",
  },
  ja: {
    title: "ご注文手続き",
    subtitle: "簡単な手順でご注文を完了できます。",
    stepInfo: "お客様",
    stepAddress: "配送",
    stepPayment: "お支払い",
    customerInfo: "お客様情報",
    fullName: "氏名",
    namePlaceholder: "氏名を入力してください",
    phone: "電話番号",
    email: "メールアドレス",
    deliveryAddress: "配送先住所",
    city: "市区町村",
    cityPlaceholder: "市区町村",
    detailedAddress: "詳細住所",
    addressPlaceholder: "番地、建物名、階数、目印...",
    paymentMethod: "お支払い方法",
    cash: "代金引換",
    cashDescription: "商品到着時にお支払いください。",
    card: "オンライン決済デモ",
    cardDescription: "シミュレーションのみ。カード情報は不要です。",
    orderSummary: "注文概要",
    quantity: "数量",
    productsCount: "商品数",
    demoNotice: "これはデモ画面です。料金の請求や実際の注文は行われません。",
    confirmOrder: "注文を確定する",
    successTitle: "ご注文が確定しました！",
    successDescription: "ご利用ありがとうございます。デモ注文が登録されました。",
    orderNumber: "注文番号",
    viewOrder: "注文詳細を見る",
    emptyDescription: "注文を確定する前にカートに商品を追加してください。",
    paymentSimulation: "シミュレーションのみ",
    secureNote: "お客様の情報はこのデモ注文のみに使用されます。",
    subtotal: "商品小計",
    shipping: "送料",
    freeShipping: "無料",
    ordersClosedTitle: "現在ご注文を受け付けていません",
    ordersClosedDescription: "申し訳ありません。現在、新しい注文を受け付けていません。しばらくしてからもう一度お試しください。",
  },
  pt: {
    title: "Finalizar compra",
    subtitle: "Apenas alguns passos para receber seu pedido.",
    stepInfo: "Cliente",
    stepAddress: "Entrega",
    stepPayment: "Pagamento",
    customerInfo: "Informações do cliente",
    fullName: "Nome completo",
    namePlaceholder: "Digite seu nome completo",
    phone: "Número de telefone",
    email: "Endereço de e-mail",
    deliveryAddress: "Endereço de entrega",
    city: "Cidade",
    cityPlaceholder: "Cidade",
    detailedAddress: "Endereço completo",
    addressPlaceholder: "Rua, número do edifício, andar, referência...",
    paymentMethod: "Método de pagamento",
    cash: "Pagamento na entrega",
    cashDescription: "Pague quando seu pedido chegar.",
    card: "Pagamento online de demonstração",
    cardDescription: "Apenas simulação, sem dados do cartão.",
    orderSummary: "Resumo do pedido",
    quantity: "Quantidade",
    productsCount: "Total de produtos",
    demoNotice: "Esta é apenas uma demonstração. Nenhum pagamento ou pedido real será realizado.",
    confirmOrder: "Confirmar pedido",
    successTitle: "Seu pedido foi confirmado!",
    successDescription: "Obrigado pela confiança. Seu pedido de demonstração foi registrado.",
    orderNumber: "Número do pedido",
    viewOrder: "Ver detalhes do pedido",
    emptyDescription: "Adicione produtos ao carrinho antes de finalizar o pedido.",
    paymentSimulation: "Apenas simulação",
    secureNote: "Seus dados são usados apenas para este pedido de demonstração.",
    subtotal: "Subtotal dos produtos",
    shipping: "Frete",
    freeShipping: "Grátis",
    ordersClosedTitle: "Os pedidos estão temporariamente fechados",
    ordersClosedDescription: "Desculpe, a loja não está aceitando novos pedidos no momento. Tente novamente mais tarde.",
  },
};

const stockErrorMessages: Record<LanguageCode, string> = {
  ar: "بعض المنتجات لم تعد متوفرة بالكمية المطلوبة. راجع سلتك وحاول مرة أخرى.",
  en: "Some products are no longer available in the requested quantity. Please review your cart.",
  fr: "Certains produits ne sont plus disponibles en quantité suffisante. Veuillez vérifier votre panier.",
  es: "Algunos productos ya no están disponibles en la cantidad solicitada. Revisa tu carrito.",
  de: "Einige Produkte sind nicht mehr in der gewünschten Menge verfügbar. Bitte überprüfe deinen Warenkorb.",
  tr: "Bazı ürünler istenen miktarda mevcut değil. Lütfen sepetinizi kontrol edin.",
  zh: "部分商品的库存不足，请检查您的购物车。",
  ja: "一部の商品はご希望の数量をご用意できません。カートをご確認ください。",
  pt: "Alguns produtos não estão mais disponíveis na quantidade solicitada. Verifique seu carrinho.",
};

export default function CheckoutForm() {
  const dispatch = useAppDispatch();

  const items = useAppSelector(selectCartItems);
  const subtotal = useAppSelector(selectCartTotalPrice);
  const storeSettings = useAppSelector(selectStoreSettings);

  const shippingThresholdUSD = convertCurrency(
    storeSettings.freeShippingThreshold,
    storeSettings.shippingCurrency,
    "USD"
  );
  const shippingFeeUSD = convertCurrency(
    storeSettings.shippingFee,
    storeSettings.shippingCurrency,
    "USD"
  );
  const hasFreeShipping =
    shippingThresholdUSD > 0 && subtotal >= shippingThresholdUSD;
  const shipping = hasFreeShipping ? 0 : shippingFeeUSD;
  const total = subtotal + shipping;

  const { t, language } = useTranslation();
  const labels = checkoutLabels[language];

  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>("cash");

  const [orderNumber, setOrderNumber] = useState("");
  const [stockError, setStockError] = useState("");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!storeSettings.acceptOrders || items.length === 0) return;

    const formData = new FormData(event.currentTarget);

    const customer = {
      name: String(formData.get("name") ?? "").trim(),
      phone: String(formData.get("phone") ?? "").trim(),
      email: String(formData.get("email") ?? "").trim(),
      city: String(formData.get("city") ?? "").trim(),
      address: String(formData.get("address") ?? "").trim(),
    };

    const generatedOrderNumber = `ORD-${Date.now()
      .toString()
      .slice(-8)}`;

    const order: Order = {
      id: generatedOrderNumber,
      customer,
      items: items.map((item) => ({
        product: item.product,
        quantity: item.quantity,
        selectedVariants: item.selectedVariants ?? {},
      })),
      subtotal,
      shippingFeeUSD: shipping,
      totalUSD: total,
      paymentMethod,
      status: "confirmed",
      createdAt: new Date().toISOString(),
    };

    const result = dispatch(placeOrder(order));

    if (!result.success) {
      setStockError(
        result.reason === "orders-disabled"
          ? labels.ordersClosedDescription
          : stockErrorMessages[language]
      );
      return;
    }

    setStockError("");
    setOrderNumber(generatedOrderNumber);
    dispatch(clearCart());
  };

  if (orderNumber) {
    return (
      <div className={styles.success}>
        <div className={styles.successIcon}>✓</div>
        <span className={styles.successEyebrow}>LUNEX</span>
        <h2>{labels.successTitle}</h2>
        <p>{labels.successDescription}</p>

        <p className={styles.orderNumber}>
          {labels.orderNumber}: {orderNumber}
        </p>

        <Link
          href={`/orders/${orderNumber}`}
          className={styles.primaryButton}
        >
          {labels.viewOrder}
        </Link>

        <Link href="/products" className={styles.continueLink}>
          {t.continueShopping}
        </Link>
      </div>
    );
  }

  if (!storeSettings.acceptOrders) {
    return (
      <div className={styles.empty} role="status">
        <div className={styles.emptyIcon}>🛍</div>
        <h2>{labels.ordersClosedTitle}</h2>
        <p>{labels.ordersClosedDescription}</p>
        <Link href="/products" className={styles.primaryButton}>
          {t.continueShopping}
        </Link>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className={styles.empty}>
        <div className={styles.emptyIcon}>🛍</div>
        <h2>{t.emptyCart}</h2>
        <p>{labels.emptyDescription}</p>

        <Link href="/products" className={styles.primaryButton}>
          {t.continueShopping}
        </Link>
      </div>
    );
  }

  const totalQuantity = items.reduce(
    (total, item) => total + item.quantity,
    0
  );

  return (
    <div className={styles.checkoutPage}>
      <header className={styles.pageHeader}>
        <span className={styles.eyebrow}>LUNEX STORE</span>
        <h1>{labels.title}</h1>
        <p>{labels.subtitle}</p>

        <div className={styles.progress}>
          <div className={styles.progressStep}>
            <span className={styles.progressNumber}>1</span>
            <span>{labels.stepInfo}</span>
          </div>

          <span className={styles.progressLine} />

          <div className={styles.progressStep}>
            <span className={styles.progressNumber}>2</span>
            <span>{labels.stepAddress}</span>
          </div>

          <span className={styles.progressLine} />

          <div className={styles.progressStep}>
            <span className={styles.progressNumber}>3</span>
            <span>{labels.stepPayment}</span>
          </div>
        </div>
      </header>

      <form className={styles.checkout} onSubmit={handleSubmit}>
        <div className={styles.formColumn}>
          <section className={styles.formSection}>
            <div className={styles.sectionHeader}>
              <span className={styles.sectionNumber}>01</span>
              <div>
                <h2>{labels.customerInfo}</h2>
                <p>{labels.fullName} · {labels.phone} · {labels.email}</p>
              </div>
            </div>

            <div className={styles.fields}>
              <label className={`${styles.field} ${styles.fieldWide}`}>
                {labels.fullName}
                <input
                  type="text"
                  name="name"
                  placeholder={labels.namePlaceholder}
                  autoComplete="name"
                  required
                />
              </label>

              <label className={styles.field}>
                {labels.phone}
                <input
                  type="tel"
                  name="phone"
                  placeholder="01xxxxxxxxx"
                  autoComplete="tel"
                  required
                />
              </label>

              <label className={styles.field}>
                {labels.email}
                <input
                  type="email"
                  name="email"
                  placeholder="example@email.com"
                  autoComplete="email"
                  required
                />
              </label>
            </div>
          </section>

          <section className={styles.formSection}>
            <div className={styles.sectionHeader}>
              <span className={styles.sectionNumber}>02</span>
              <div>
                <h2>{labels.deliveryAddress}</h2>
                <p>{labels.city} · {labels.detailedAddress}</p>
              </div>
            </div>

            <div className={styles.fields}>
              <label className={styles.field}>
                {labels.city}
                <input
                  type="text"
                  name="city"
                  placeholder={labels.cityPlaceholder}
                  autoComplete="address-level2"
                  required
                />
              </label>

              <label className={`${styles.field} ${styles.fieldWide}`}>
                {labels.detailedAddress}
                <textarea
                  name="address"
                  placeholder={labels.addressPlaceholder}
                  autoComplete="street-address"
                  rows={4}
                  required
                />
              </label>
            </div>
          </section>

          <section className={styles.formSection}>
            <div className={styles.sectionHeader}>
              <span className={styles.sectionNumber}>03</span>
              <div>
                <h2>{labels.paymentMethod}</h2>
                <p>{labels.paymentSimulation}</p>
              </div>
            </div>

            <div className={styles.paymentOptions}>
              <label
                className={`${styles.paymentOption} ${
                  paymentMethod === "cash"
                    ? styles.paymentOptionSelected
                    : ""
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  value="cash"
                  checked={paymentMethod === "cash"}
                  onChange={() => setPaymentMethod("cash")}
                />

                <span className={styles.paymentIcon}>
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <rect x="2.5" y="5" width="19" height="14" rx="2" />
                    <circle cx="12" cy="12" r="3" />
                    <path d="M6 9h.01M18 15h.01" />
                  </svg>
                </span>

                <span className={styles.paymentText}>
                  <strong>{labels.cash}</strong>
                  <small>{labels.cashDescription}</small>
                </span>

                <span className={styles.radioMark} />
              </label>

              <label
                className={`${styles.paymentOption} ${
                  paymentMethod === "card"
                    ? styles.paymentOptionSelected
                    : ""
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  value="card"
                  checked={paymentMethod === "card"}
                  onChange={() => setPaymentMethod("card")}
                />

                <span className={styles.paymentIcon}>
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <rect x="2.5" y="5" width="19" height="14" rx="2" />
                    <path d="M3 10h18M7 15h3" />
                  </svg>
                </span>

                <span className={styles.paymentText}>
                  <strong>{labels.card}</strong>
                  <small>{labels.cardDescription}</small>
                </span>

                <span className={styles.radioMark} />
              </label>
            </div>
          </section>
        </div>

        <aside className={styles.summary}>
          <div className={styles.summaryHeader}>
            <div>
              <span className={styles.summaryEyebrow}>LUNEX</span>
              <h2>{labels.orderSummary}</h2>
            </div>

            <span className={styles.itemCount}>{totalQuantity}</span>
          </div>

          <div className={styles.items}>
            {items.map((item) => {
              const productName = getProductTranslation(
                item.product,
                language
              ).name;

              const productImage = item.product.images?.[0]?.url;

              return (
                <div
                  className={styles.summaryItem}
                  key={item.lineId}
                >
                  <div className={styles.productImage}>
                    {productImage ? (
                      <Image
                        src={productImage}
                        alt={productName}
                        fill
                        sizes="72px"
                        unoptimized
                      />
                    ) : (
                      <span> L </span>
                    )}
                  </div>

                  <div className={styles.productDetails}>
                    <p className={styles.productName}>{productName}</p>

                    {Object.entries(item.selectedVariants ?? {}).map(
                      ([name, value]) => (
                        <small key={name}>
                          {getTranslatedVariantName(name, t.size)}: {value}
                        </small>
                      )
                    )}

                    <small>
                      {labels.quantity}: {item.quantity}
                    </small>

                    <strong className={styles.productPrice}>
                      <PriceDisplay
                        amount={item.product.price * item.quantity}
                        sourceCurrency={item.product.currency}
                      />
                    </strong>
                  </div>
                </div>
              );
            })}
          </div>

          <div className={styles.summaryDivider} />

          <div className={styles.totalRow}>
            <span>{labels.productsCount}</span>
            <strong>{totalQuantity}</strong>
          </div>

          <div className={styles.totalRow}>
            <span>{labels.subtotal}</span>
            <strong>
              <PriceDisplay amount={subtotal} sourceCurrency="USD" />
            </strong>
          </div>

          <div className={styles.totalRow}>
            <span>{labels.shipping}</span>
            <strong>
              {hasFreeShipping ? labels.freeShipping : (
                <PriceDisplay amount={shipping} sourceCurrency="USD" />
              )}
            </strong>
          </div>

          <div className={styles.grandTotal}>
            <span>{t.total}</span>
            <strong>
              <PriceDisplay amount={total} sourceCurrency="USD" />
            </strong>
          </div>

          <p className={styles.demoNotice}>
            {labels.demoNotice}
          </p>

          {stockError && (
            <p className={styles.demoNotice} role="alert">
              {stockError}
            </p>
          )}

          <button type="submit" className={styles.primaryButton}>
            <span>{labels.confirmOrder}</span>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </button>

          <div className={styles.secureNote}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <rect x="4" y="10" width="16" height="11" rx="2" />
              <path d="M8 10V7a4 4 0 0 1 8 0v3" />
            </svg>
            <span>{labels.secureNote}</span>
          </div>
        </aside>
      </form>
    </div>
  );
}
