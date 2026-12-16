
"use client";

import { useEffect, useState } from "react";
import {
  Bell,
  Monitor,
  ShieldCheck,
  Save,
  Store,
  Truck,
  Coins,
  ShoppingCart,
} from "lucide-react";

import { useAppDispatch, useAppSelector } from "@/store/hooks";

import {
  selectCurrency,
  setCurrency,
} from "@/features/settings/settingsSlice";

import {
  updateStoreSettings,
  type StorefrontSettings,
} from "@/features/storeSettings/storeSettingsSlice";

import { convertCurrency } from "@/lib/currency";

import type { CurrencyCode } from "@/types/locale";

import styles from "./Settings.module.css";

interface AdminSettings {
  orderNotifications: boolean;
  lowStockNotifications: boolean;
  weeklyReports: boolean;
  compactTable: boolean;

  storeName: string;
  storeDescription: string;
  storeEmail: string;
  storePhone: string;
  storeAddress: string;

  shippingFee: number;
  freeShippingThreshold: number;
  acceptOrders: boolean;
}

const defaultSettings: AdminSettings = {
  orderNotifications: true,
  lowStockNotifications: true,
  weeklyReports: false,
  compactTable: false,

  storeName: "LUNEX",
  storeDescription: "متجرك الإلكتروني لكل ما تحتاجه.",
  storeEmail: "",
  storePhone: "",
  storeAddress: "",

  shippingFee: 5,
  freeShippingThreshold: 100,
  acceptOrders: true,
};

export default function AdminSettingsPage() {
  const dispatch = useAppDispatch();

  const currency = useAppSelector(selectCurrency);

  const [settings, setSettings] =
    useState<AdminSettings>(defaultSettings);

  const [draftCurrency, setDraftCurrency] =
    useState<CurrencyCode>("USD");

  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      const storedAdmin = localStorage.getItem(
        "lunex-admin-settings"
      );

      const storedStore = localStorage.getItem(
        "store-business-settings"
      );

      let adminData: Partial<AdminSettings> = {};

      if (storedAdmin) {
        try {
          adminData = JSON.parse(
            storedAdmin
          ) as Partial<AdminSettings>;
        } catch {
          localStorage.removeItem("lunex-admin-settings");
        }
      }

      let businessData: Partial<StorefrontSettings> = {};

      if (storedStore) {
        try {
          businessData = JSON.parse(
            storedStore
          ) as Partial<StorefrontSettings>;
        } catch {
          localStorage.removeItem("store-business-settings");
        }
      } else {
        // Migrate old store settings from the admin settings key.
        businessData = {
          storeName: adminData.storeName,
          storeDescription: adminData.storeDescription,
          storeEmail: adminData.storeEmail,
          storePhone: adminData.storePhone,
          storeAddress: adminData.storeAddress,
          shippingFee: adminData.shippingFee,
          freeShippingThreshold:
            adminData.freeShippingThreshold,
          acceptOrders: adminData.acceptOrders,
          shippingCurrency: currency,
        };
      }

      const normalizedBusinessData: StorefrontSettings = {
        storeName: businessData.storeName ?? "LUNEX",
        storeDescription:
          businessData.storeDescription ??
          "متجرك الإلكتروني لكل ما تحتاجه.",
        storeEmail: businessData.storeEmail ?? "",
        storePhone: businessData.storePhone ?? "",
        storeAddress: businessData.storeAddress ?? "",

        shippingFee: Math.max(
          0,
          Number(businessData.shippingFee ?? 5)
        ),

        freeShippingThreshold: Math.max(
          0,
          Number(businessData.freeShippingThreshold ?? 100)
        ),

        shippingCurrency:
          businessData.shippingCurrency === "EGP"
            ? "EGP"
            : "USD",

        acceptOrders: businessData.acceptOrders ?? true,
      };

      // تحديث Redux بالقيم المحفوظة أو القيم الافتراضية.
      dispatch(updateStoreSettings(normalizedBusinessData));

      // حفظ البيانات بعد توحيدها في التخزين المحلي.
      localStorage.setItem(
        "store-business-settings",
        JSON.stringify(normalizedBusinessData)
      );

      const sourceCurrency =
        normalizedBusinessData.shippingCurrency;

      setDraftCurrency(currency);

      setSettings({
        ...defaultSettings,
        ...adminData,

        storeName: normalizedBusinessData.storeName,
        storeDescription:
          normalizedBusinessData.storeDescription,
        storeEmail: normalizedBusinessData.storeEmail,
        storePhone: normalizedBusinessData.storePhone,
        storeAddress: normalizedBusinessData.storeAddress,

        shippingFee: convertCurrency(
          normalizedBusinessData.shippingFee,
          sourceCurrency,
          currency
        ),

        freeShippingThreshold: convertCurrency(
          normalizedBusinessData.freeShippingThreshold,
          sourceCurrency,
          currency
        ),

        acceptOrders: normalizedBusinessData.acceptOrders,
      });
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [currency, dispatch]);

  function updateSetting<K extends keyof AdminSettings>(
    key: K,
    value: AdminSettings[K]
  ) {
    setSettings((current) => ({
      ...current,
      [key]: value,
    }));

    setSaved(false);
  }

  function saveSettings() {
    const storeData: StorefrontSettings = {
      storeName: settings.storeName.trim() || "LUNEX",
      storeDescription: settings.storeDescription,
      storeEmail: settings.storeEmail.trim(),
      storePhone: settings.storePhone.trim(),
      storeAddress: settings.storeAddress.trim(),

      shippingFee: Math.max(0, settings.shippingFee),

      freeShippingThreshold: Math.max(
        0,
        settings.freeShippingThreshold
      ),

      shippingCurrency: currency,
      acceptOrders: settings.acceptOrders,
    };

    // حفظ بيانات المتجر مباشرة في المتصفح.
    localStorage.setItem(
      "store-business-settings",
      JSON.stringify(storeData)
    );

    // تحديث Redux حتى تظهر التغييرات فورًا.
    dispatch(updateStoreSettings(storeData));

    const adminData = {
      orderNotifications: settings.orderNotifications,
      lowStockNotifications: settings.lowStockNotifications,
      weeklyReports: settings.weeklyReports,
      compactTable: settings.compactTable,
    };

    localStorage.setItem(
      "lunex-admin-settings",
      JSON.stringify(adminData)
    );

    setSaved(true);
  }

  function handleCurrencyChange(value: string) {
    const nextCurrency = value as CurrencyCode;

    if (nextCurrency === currency) return;

    const convertedShippingFee = convertCurrency(
      settings.shippingFee,
      draftCurrency,
      nextCurrency
    );

    const convertedThreshold = convertCurrency(
      settings.freeShippingThreshold,
      draftCurrency,
      nextCurrency
    );

    setSettings((current) => ({
      ...current,
      shippingFee: convertedShippingFee,
      freeShippingThreshold: convertedThreshold,
    }));

    setDraftCurrency(nextCurrency);

    dispatch(setCurrency(nextCurrency));

    setSaved(false);
  }

  return (
    <main className={styles.page}>
      <header className={styles.heading}>
        <div>
          <span className={styles.eyebrow}>إدارة المتجر</span>
          <h1>الإعدادات</h1>
          <p>
            إدارة بيانات المتجر وتفضيلات لوحة الإدارة وإعدادات البيع والشحن.
          </p>
        </div>
      </header>

      {/* Store information */}
      <section className={styles.settingsCard}>
        <div className={styles.sectionHeading}>
          <div className={styles.sectionIcon}>
            <Store size={21} />
          </div>

          <div>
            <h2>معلومات المتجر</h2>
            <p>البيانات الأساسية التي تعرّف متجرك.</p>
          </div>
        </div>

        <div className={styles.formGrid}>
          <label className={styles.field}>
            <span>اسم المتجر</span>
            <input
              type="text"
              value={settings.storeName}
              onChange={(event) =>
                updateSetting("storeName", event.target.value)
              }
              placeholder="اسم المتجر"
            />
          </label>

          <label className={styles.field}>
            <span>البريد الإلكتروني</span>
            <input
              type="email"
              value={settings.storeEmail}
              onChange={(event) =>
                updateSetting("storeEmail", event.target.value)
              }
              placeholder="store@example.com"
              dir="ltr"
            />
          </label>

          <label className={styles.field}>
            <span>رقم الهاتف</span>
            <input
              type="tel"
              value={settings.storePhone}
              onChange={(event) =>
                updateSetting("storePhone", event.target.value)
              }
              placeholder="رقم الهاتف"
              dir="ltr"
            />
          </label>

          <label className={styles.field}>
            <span>عنوان المتجر</span>
            <input
              type="text"
              value={settings.storeAddress}
              onChange={(event) =>
                updateSetting("storeAddress", event.target.value)
              }
              placeholder="المدينة والعنوان"
            />
          </label>

          <label className={`${styles.field} ${styles.fullWidth}`}>
            <span>وصف المتجر</span>
            <textarea
              value={settings.storeDescription}
              onChange={(event) =>
                updateSetting("storeDescription", event.target.value)
              }
              placeholder="اكتب وصفًا مختصرًا للمتجر..."
              rows={3}
            />
          </label>
        </div>
      </section>

      {/* Currency */}
      <section className={styles.settingsCard}>
        <div className={styles.sectionHeading}>
          <div className={styles.sectionIcon}>
            <Coins size={21} />
          </div>

          <div>
            <h2>العملة</h2>
            <p>
              تحديد العملة المستخدمة في عرض أسعار المنتجات داخل المتجر.
            </p>
          </div>
        </div>

        <div className={styles.currencyField}>
          <label htmlFor="store-currency">العملة الافتراضية</label>

          <select
            id="store-currency"
            value={currency}
            onChange={(event) =>
              handleCurrencyChange(event.target.value)
            }
          >
            <option value="USD">الدولار الأمريكي (USD)</option>
            <option value="EGP">الجنيه المصري (EGP)</option>
          </select>

          <span>
            تغيير العملة هنا يحدّث إعداد العملة المشترك مع واجهة المتجر.
          </span>
        </div>
      </section>

      {/* Shipping */}
      <section className={styles.settingsCard}>
        <div className={styles.sectionHeading}>
          <div className={styles.sectionIcon}>
            <Truck size={21} />
          </div>

          <div>
            <h2>إعدادات الشحن</h2>
            <p>تحديد رسوم الشحن والحد الأدنى للحصول على شحن مجاني.</p>
          </div>
        </div>

        <div className={styles.formGrid}>
          <label className={styles.field}>
            <span>رسوم الشحن</span>
            <div className={styles.numberInput}>
              <input
                type="number"
                min="0"
                step="0.01"
                value={settings.shippingFee}
                onChange={(event) =>
                  updateSetting(
                    "shippingFee",
                    Math.max(0, Number(event.target.value))
                  )
                }
              />
              <span>{currency}</span>
            </div>
          </label>

          <label className={styles.field}>
            <span>الحد الأدنى للشحن المجاني</span>
            <div className={styles.numberInput}>
              <input
                type="number"
                min="0"
                step="0.01"
                value={settings.freeShippingThreshold}
                onChange={(event) =>
                  updateSetting(
                    "freeShippingThreshold",
                    Math.max(0, Number(event.target.value))
                  )
                }
              />
              <span>{currency}</span>
            </div>
          </label>
        </div>

        <p className={styles.fieldHint}>
          رسوم الشحن والحد المجاني مرتبطان بعملة الإعدادات الحالية،
          ويتم تحويلهما تلقائيًا عند تغيير العملة.
        </p>
      </section>

      {/* Orders */}
      <section className={styles.settingsCard}>
        <div className={styles.sectionHeading}>
          <div className={styles.sectionIcon}>
            <ShoppingCart size={21} />
          </div>

          <div>
            <h2>إعدادات الطلبات</h2>
            <p>التحكم في استقبال الطلبات الجديدة.</p>
          </div>
        </div>

        <div className={styles.settingRow}>
          <div>
            <strong>استقبال الطلبات</strong>
            <span>
              عند إيقاف هذا الخيار، لن يتمكن العملاء من إتمام طلبات جديدة.
            </span>
          </div>

          <input
            type="checkbox"
            checked={settings.acceptOrders}
            onChange={(event) =>
              updateSetting("acceptOrders", event.target.checked)
            }
            aria-label="استقبال الطلبات"
          />
        </div>
      </section>

      {/* Notifications */}
      <section className={styles.settingsCard}>
        <div className={styles.sectionHeading}>
          <div className={styles.sectionIcon}>
            <Bell size={21} />
          </div>

          <div>
            <h2>التنبيهات</h2>
            <p>تحديد تفضيلات التنبيهات والتقارير الخاصة بالإدارة.</p>
          </div>
        </div>

        <div className={styles.settingRow}>
          <div>
            <strong>تنبيهات الطلبات</strong>
            <span>تفعيل تفضيل تنبيهات الطلبات الجديدة.</span>
          </div>

          <input
            type="checkbox"
            checked={settings.orderNotifications}
            onChange={(event) =>
              updateSetting("orderNotifications", event.target.checked)
            }
            aria-label="تنبيهات الطلبات"
          />
        </div>

        <div className={styles.settingRow}>
          <div>
            <strong>تنبيهات المخزون المنخفض</strong>
            <span>
              تفعيل تفضيل التنبيه عند انخفاض مخزون المنتجات.
            </span>
          </div>

          <input
            type="checkbox"
            checked={settings.lowStockNotifications}
            onChange={(event) =>
              updateSetting(
                "lowStockNotifications",
                event.target.checked
              )
            }
            aria-label="تنبيهات المخزون المنخفض"
          />
        </div>

        <div className={styles.settingRow}>
          <div>
            <strong>التقارير الأسبوعية</strong>
            <span>تفعيل تفضيل التقارير الأسبوعية.</span>
          </div>

          <input
            type="checkbox"
            checked={settings.weeklyReports}
            onChange={(event) =>
              updateSetting("weeklyReports", event.target.checked)
            }
            aria-label="التقارير الأسبوعية"
          />
        </div>
      </section>

      {/* Admin appearance */}
      <section className={styles.settingsCard}>
        <div className={styles.sectionHeading}>
          <div className={styles.sectionIcon}>
            <Monitor size={21} />
          </div>

          <div>
            <h2>مظهر لوحة الإدارة</h2>
            <p>تفضيلات عرض البيانات والجداول.</p>
          </div>
        </div>

        <div className={styles.settingRow}>
          <div>
            <strong>عرض الجداول بشكل مضغوط</strong>
            <span>
              تفضيل عرض عدد أكبر من الصفوف في مساحة أقل.
            </span>
          </div>

          <input
            type="checkbox"
            checked={settings.compactTable}
            onChange={(event) =>
              updateSetting("compactTable", event.target.checked)
            }
            aria-label="عرض الجداول بشكل مضغوط"
          />
        </div>
      </section>

      {/* Information */}
      <section className={styles.infoCard}>
        <div className={styles.infoIcon}>
          <ShieldCheck size={22} />
        </div>

        <div>
          <h2>معلومات الحفظ والإدارة</h2>
          <p>
            تُحفظ بيانات المتجر وتفضيلات الإدارة محليًا في هذا المتصفح.
            إعداد العملة يُحفظ من خلال نظام إعدادات المتجر الحالي.
            هذه الإعدادات ليست نظام صلاحيات أو حماية لتسجيل الدخول.
          </p>
        </div>
      </section>

      <div className={styles.actions}>
        {saved && (
          <span className={styles.success}>
            تم حفظ الإعدادات بنجاح.
          </span>
        )}

        <button type="button" onClick={saveSettings}>
          <Save size={18} />
          حفظ الإعدادات
        </button>
      </div>
    </main>
  );
}
