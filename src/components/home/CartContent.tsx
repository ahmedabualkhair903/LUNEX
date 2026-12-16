
"use client";

import Image from "next/image";
import Link from "next/link";

import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  selectCartItems,
  selectCartTotalPrice,
  selectCartTotalQuantity,
  updateCartQuantity,
  removeFromCart,
  clearCart,
} from "@/features/cart/cartSlice";

import { useTranslation } from "@/hooks/useTranslation";
import type { LanguageCode } from "@/types/locale";

import styles from "./CartContent.module.css";
import PriceDisplay from "./PriceDisplay";
import { getProductTranslation } from "@/data/productTranslations";
import { getTranslatedVariantName } from "@/lib/productVariants";

const cartLabels: Record<
  LanguageCode,
  {
    emptyDescription: string;
    yourProducts: string;
    clearCart: string;
    decrease: string;
    increase: string;
    delete: string;
    orderSummary: string;
    pieces: string;
    productsTotal: string;
    shippingNote: string;
  }
> = {
  ar: {
    emptyDescription: "لم تضف أي منتجات إلى سلة المشتريات حتى الآن.",
    yourProducts: "منتجاتك",
    clearCart: "إفراغ السلة",
    decrease: "تقليل الكمية",
    increase: "زيادة الكمية",
    delete: "حذف",
    orderSummary: "ملخص الطلب",
    pieces: "عدد القطع",
    productsTotal: "إجمالي المنتجات",
    shippingNote: "تكلفة الشحن والضرائب ستُحسب لاحقًا عند إتمام الطلب.",
  },
  en: {
    emptyDescription: "You haven't added any products to your cart yet.",
    yourProducts: "Your Products",
    clearCart: "Clear Cart",
    decrease: "Decrease quantity",
    increase: "Increase quantity",
    delete: "Remove",
    orderSummary: "Order Summary",
    pieces: "Items",
    productsTotal: "Products Total",
    shippingNote: "Shipping and taxes will be calculated at checkout.",
  },
  fr: {
    emptyDescription: "Vous n'avez encore ajouté aucun produit à votre panier.",
    yourProducts: "Vos produits",
    clearCart: "Vider le panier",
    decrease: "Diminuer la quantité",
    increase: "Augmenter la quantité",
    delete: "Supprimer",
    orderSummary: "Résumé de la commande",
    pieces: "Articles",
    productsTotal: "Total des produits",
    shippingNote: "Les frais de livraison et les taxes seront calculés à la commande.",
  },
  es: {
    emptyDescription: "Todavía no has añadido productos a tu carrito.",
    yourProducts: "Tus productos",
    clearCart: "Vaciar carrito",
    decrease: "Reducir cantidad",
    increase: "Aumentar cantidad",
    delete: "Eliminar",
    orderSummary: "Resumen del pedido",
    pieces: "Artículos",
    productsTotal: "Total de productos",
    shippingNote: "El envío y los impuestos se calcularán al finalizar la compra.",
  },
  de: {
    emptyDescription: "Du hast noch keine Produkte in deinen Warenkorb gelegt.",
    yourProducts: "Deine Produkte",
    clearCart: "Warenkorb leeren",
    decrease: "Menge verringern",
    increase: "Menge erhöhen",
    delete: "Entfernen",
    orderSummary: "Bestellübersicht",
    pieces: "Artikel",
    productsTotal: "Produktgesamtpreis",
    shippingNote: "Versandkosten und Steuern werden beim Checkout berechnet.",
  },
  tr: {
    emptyDescription: "Henüz sepetinize ürün eklemediniz.",
    yourProducts: "Ürünleriniz",
    clearCart: "Sepeti temizle",
    decrease: "Adedi azalt",
    increase: "Adedi artır",
    delete: "Sil",
    orderSummary: "Sipariş özeti",
    pieces: "Ürün adedi",
    productsTotal: "Ürünlerin toplamı",
    shippingNote: "Kargo ve vergiler ödeme sırasında hesaplanacaktır.",
  },
  zh: {
    emptyDescription: "您尚未向购物车添加任何商品。",
    yourProducts: "您的商品",
    clearCart: "清空购物车",
    decrease: "减少数量",
    increase: "增加数量",
    delete: "删除",
    orderSummary: "订单摘要",
    pieces: "商品数量",
    productsTotal: "商品总额",
    shippingNote: "运费和税费将在结账时计算。",
  },
  ja: {
    emptyDescription: "カートに商品がまだ追加されていません。",
    yourProducts: "商品一覧",
    clearCart: "カートを空にする",
    decrease: "数量を減らす",
    increase: "数量を増やす",
    delete: "削除",
    orderSummary: "注文概要",
    pieces: "商品数",
    productsTotal: "商品合計",
    shippingNote: "送料と税金はチェックアウト時に計算されます。",
  },
  pt: {
    emptyDescription: "Ainda não adicionou produtos ao seu carrinho.",
    yourProducts: "Seus produtos",
    clearCart: "Esvaziar carrinho",
    decrease: "Diminuir quantidade",
    increase: "Aumentar quantidade",
    delete: "Remover",
    orderSummary: "Resumo do pedido",
    pieces: "Itens",
    productsTotal: "Total dos produtos",
    shippingNote: "O envio e os impostos serão calculados no checkout.",
  },
};

export default function CartContent() {
  const dispatch = useAppDispatch();

  const items = useAppSelector(selectCartItems);
  const totalPrice = useAppSelector(selectCartTotalPrice);
  const totalQuantity = useAppSelector(selectCartTotalQuantity);

  const { t, language } = useTranslation();

  const labels = cartLabels[language];

  if (items.length === 0) {
    return (
      <section className={styles.empty}>
        <h2>{t.emptyCart}</h2>

        <p>{labels.emptyDescription}</p>

        <Link href="/products" className={styles.continueButton}>
          {t.continueShopping}
        </Link>
      </section>
    );
  }

  return (
    <section className={styles.container}>
      <div className={styles.itemsSection}>
        <div className={styles.sectionHeader}>
          <h2>{labels.yourProducts}</h2>

          <button
            type="button"
            onClick={() => dispatch(clearCart())}
            className={styles.clearButton}
          >
            {labels.clearCart}
          </button>
        </div>

        {items.map((item) => (
          <article key={item.lineId} className={styles.item}>
            <div className={styles.productImage}>
              {item.product.images[0] && (
                <Image
                  src={item.product.images[0].url}
                  alt={getProductTranslation(item.product, language).name}
                  fill
                  unoptimized
                  sizes="100px"
                />
              )}
            </div>

            <div className={styles.productInfo}>
              <h3>{getProductTranslation(item.product, language).name}</h3>

              <p className={styles.price}>
                <PriceDisplay amount={item.product.price} sourceCurrency={item.product.currency} />
              </p>

              {Object.entries(item.selectedVariants).map(([name, value]) => (
                <p key={name}>
                  {getTranslatedVariantName(name, t.size)}: {value}
                </p>
              ))}
            </div>

            <div className={styles.quantityControls}>
              <button
                type="button"
                aria-label={labels.decrease}
                onClick={() =>
                  dispatch(
                    updateCartQuantity({
                      lineId: item.lineId,
                      quantity: item.quantity - 1,
                    })
                  )
                }
              >
                −
              </button>

              <span>{item.quantity}</span>

              <button
                type="button"
                aria-label={labels.increase}
                onClick={() =>
                  dispatch(
                    updateCartQuantity({
                      lineId: item.lineId,
                      quantity: item.quantity + 1,
                    })
                  )
                }
              >
                +
              </button>
            </div>

            <strong className={styles.itemTotal}>
              <PriceDisplay
                amount={item.product.price * item.quantity}
                sourceCurrency={item.product.currency}
              />
            </strong>

            <button
              type="button"
              className={styles.removeButton}
              onClick={() => dispatch(removeFromCart(item.lineId))}
            >
              {labels.delete}
            </button>
          </article>
        ))}
      </div>

      <aside className={styles.summary}>
        <h2>{labels.orderSummary}</h2>

        <div className={styles.summaryRow}>
          <span>{labels.pieces}</span>
          <span>{totalQuantity}</span>
        </div>

        <div className={styles.summaryRow}>
          <span>{labels.productsTotal}</span>
          <PriceDisplay amount={totalPrice} sourceCurrency="USD" />
        </div>

        <div className={styles.totalRow}>
          <span>{t.total}</span>

          <strong>
            <PriceDisplay amount={totalPrice} sourceCurrency="USD" />
          </strong>
        </div>

        <p className={styles.note}>{labels.shippingNote}</p>

        <Link href="/products" className={styles.continueButton}>
          {t.continueShopping}
        </Link>

        <Link href="/checkout" className={styles.checkoutButton}>
          {t.checkout}
        </Link>
      </aside>
    </section>
  );
}
