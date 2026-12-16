
"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import {
  UserRound,
  Mail,
  Phone,
  MapPin,
  Package,
  LogOut,
  Save,
  ShieldCheck,
  ArrowLeft,
} from "lucide-react";

import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  selectCurrentUser,
  logout,
  updateProfile,
} from "@/features/auth/authSlice";

import { useTranslation } from "@/hooks/useTranslation";
import type { LanguageCode } from "@/types/locale";

import styles from "./ProfileContent.module.css";

const profileLabels: Record<
  LanguageCode,
  {
    description: string;
    loginRequired: string;
    loginMessage: string;
    personalInfo: string;
    name: string;
    email: string;
    phone: string;
    city: string;
    address: string;
    save: string;
    updated: string;
    previousOrders: string;
    welcome: string;
    accountBadge: string;
    updateHint: string;
    previousOrdersTitle: string;
    previousOrdersDescription: string;
    securityTitle: string;
    securityDescription: string;
  }
> = {
  ar: {
    description: "إدارة بياناتك الشخصية ومعلومات حسابك.",
    loginRequired: "يجب تسجيل الدخول أولًا",
    loginMessage: "سجل الدخول للوصول إلى ملفك الشخصي.",
    personalInfo: "البيانات الشخصية",
    name: "الاسم بالكامل",
    email: "البريد الإلكتروني",
    phone: "رقم الهاتف",
    city: "المدينة",
    address: "العنوان",
    save: "حفظ التعديلات",
    updated: "تم تحديث بيانات حسابك بنجاح.",
    previousOrders: "عرض طلباتي السابقة",
    welcome: "مرحبًا بك في LUNEX",
    accountBadge: "حسابك الشخصي",
    updateHint: "يمكنك تحديث بياناتك من هنا.",
    previousOrdersTitle: "طلباتك السابقة",
    previousOrdersDescription: "تابع طلباتك السابقة وراجع تفاصيل مشترياتك بسهولة.",
    securityTitle: "بياناتك في أمان",
    securityDescription: "يمكنك مراجعة وتحديث معلومات حسابك في أي وقت.",
  },

  en: {
    description: "Manage your personal details and account information.",
    loginRequired: "Login Required",
    loginMessage: "Log in to access your profile.",
    personalInfo: "Personal Information",
    name: "Full Name",
    email: "Email Address",
    phone: "Phone Number",
    city: "City",
    address: "Address",
    save: "Save Changes",
    updated: "Your account information has been updated successfully.",
    previousOrders: "View Previous Orders",
    welcome: "Welcome to LUNEX",
    accountBadge: "Personal Account",
    updateHint: "You can update your information here.",
    previousOrdersTitle: "Previous Orders",
    previousOrdersDescription: "Track your previous orders and easily review your purchase details.",
    securityTitle: "Your Data Is Secure",
    securityDescription: "You can review and update your account information at any time.",
  },

  fr: {
    description: "Gérez vos informations personnelles et votre compte.",
    loginRequired: "Connexion requise",
    loginMessage: "Connectez-vous pour accéder à votre profil.",
    personalInfo: "Informations personnelles",
    name: "Nom complet",
    email: "Adresse e-mail",
    phone: "Numéro de téléphone",
    city: "Ville",
    address: "Adresse",
    save: "Enregistrer les modifications",
    updated: "Vos informations ont été mises à jour avec succès.",
    previousOrders: "Voir mes commandes précédentes",
    welcome: "Bienvenue chez LUNEX",
    accountBadge: "Compte personnel",
    updateHint: "Vous pouvez modifier vos informations ici.",
    previousOrdersTitle: "Commandes précédentes",
    previousOrdersDescription: "Suivez vos commandes précédentes et consultez facilement les détails de vos achats.",
    securityTitle: "Vos données sont sécurisées",
    securityDescription: "Vous pouvez consulter et modifier les informations de votre compte à tout moment.",
  },

  es: {
    description: "Administra tus datos personales y la información de tu cuenta.",
    loginRequired: "Inicio de sesión requerido",
    loginMessage: "Inicia sesión para acceder a tu perfil.",
    personalInfo: "Información personal",
    name: "Nombre completo",
    email: "Correo electrónico",
    phone: "Número de teléfono",
    city: "Ciudad",
    address: "Dirección",
    save: "Guardar cambios",
    updated: "Los datos de tu cuenta se actualizaron correctamente.",
    previousOrders: "Ver mis pedidos anteriores",
    welcome: "Bienvenido a LUNEX",
    accountBadge: "Cuenta personal",
    updateHint: "Puedes actualizar tus datos desde aquí.",
    previousOrdersTitle: "Pedidos anteriores",
    previousOrdersDescription: "Consulta tus pedidos anteriores y revisa fácilmente los detalles de tus compras.",
    securityTitle: "Tus datos están seguros",
    securityDescription: "Puedes revisar y actualizar la información de tu cuenta en cualquier momento.",
  },

  de: {
    description: "Verwalte deine persönlichen Daten und Kontoinformationen.",
    loginRequired: "Anmeldung erforderlich",
    loginMessage: "Melde dich an, um auf dein Profil zuzugreifen.",
    personalInfo: "Persönliche Informationen",
    name: "Vollständiger Name",
    email: "E-Mail-Adresse",
    phone: "Telefonnummer",
    city: "Stadt",
    address: "Adresse",
    save: "Änderungen speichern",
    updated: "Deine Kontoinformationen wurden erfolgreich aktualisiert.",
    previousOrders: "Meine bisherigen Bestellungen ansehen",
    welcome: "Willkommen bei LUNEX",
    accountBadge: "Persönliches Konto",
    updateHint: "Hier kannst du deine Daten aktualisieren.",
    previousOrdersTitle: "Frühere Bestellungen",
    previousOrdersDescription: "Verfolge deine früheren Bestellungen und sieh dir deine Einkaufsdetails ganz einfach an.",
    securityTitle: "Deine Daten sind sicher",
    securityDescription: "Du kannst deine Kontoinformationen jederzeit überprüfen und aktualisieren.",
  },

  tr: {
    description: "Kişisel bilgilerinizi ve hesap bilgilerinizi yönetin.",
    loginRequired: "Giriş gerekli",
    loginMessage: "Profilinize erişmek için giriş yapın.",
    personalInfo: "Kişisel bilgiler",
    name: "Ad Soyad",
    email: "E-posta adresi",
    phone: "Telefon numarası",
    city: "Şehir",
    address: "Adres",
    save: "Değişiklikleri kaydet",
    updated: "Hesap bilgileriniz başarıyla güncellendi.",
    previousOrders: "Önceki siparişlerimi görüntüle",
    welcome: "LUNEX'e hoş geldiniz",
    accountBadge: "Kişisel hesap",
    updateHint: "Bilgilerinizi buradan güncelleyebilirsiniz.",
    previousOrdersTitle: "Önceki siparişler",
    previousOrdersDescription: "Önceki siparişlerinizi takip edin ve alışveriş detaylarınızı kolayca inceleyin.",
    securityTitle: "Bilgileriniz güvende",
    securityDescription: "Hesap bilgilerinizi istediğiniz zaman inceleyebilir ve güncelleyebilirsiniz.",
  },

  zh: {
    description: "管理您的个人资料和账户信息。",
    loginRequired: "请先登录",
    loginMessage: "登录后即可访问您的个人资料。",
    personalInfo: "个人信息",
    name: "姓名",
    email: "电子邮箱",
    phone: "电话号码",
    city: "城市",
    address: "地址",
    save: "保存更改",
    updated: "您的账户信息已成功更新。",
    previousOrders: "查看以前的订单",
    welcome: "欢迎来到 LUNEX",
    accountBadge: "个人账户",
    updateHint: "您可以在此更新您的个人信息。",
    previousOrdersTitle: "历史订单",
    previousOrdersDescription: "查看您的历史订单，并轻松了解购买详情。",
    securityTitle: "您的数据安全可靠",
    securityDescription: "您可以随时查看和更新您的账户信息。",
  },

  ja: {
    description: "個人情報とアカウント情報を管理します。",
    loginRequired: "ログインが必要です",
    loginMessage: "プロフィールにアクセスするにはログインしてください。",
    personalInfo: "個人情報",
    name: "氏名",
    email: "メールアドレス",
    phone: "電話番号",
    city: "市区町村",
    address: "住所",
    save: "変更を保存",
    updated: "アカウント情報が正常に更新されました。",
    previousOrders: "過去の注文を見る",
    welcome: "LUNEXへようこそ",
    accountBadge: "個人アカウント",
    updateHint: "こちらから個人情報を更新できます。",
    previousOrdersTitle: "過去の注文",
    previousOrdersDescription: "過去の注文を確認し、購入内容を簡単に確認できます。",
    securityTitle: "お客様のデータは安全です",
    securityDescription: "アカウント情報はいつでも確認・更新できます。",
  },

  pt: {
    description: "Gerencie seus dados pessoais e informações da conta.",
    loginRequired: "Login necessário",
    loginMessage: "Entre na sua conta para acessar seu perfil.",
    personalInfo: "Informações pessoais",
    name: "Nome completo",
    email: "Endereço de e-mail",
    phone: "Número de telefone",
    city: "Cidade",
    address: "Endereço",
    save: "Salvar alterações",
    updated: "As informações da sua conta foram atualizadas com sucesso.",
    previousOrders: "Ver meus pedidos anteriores",
    welcome: "Bem-vindo à LUNEX",
    accountBadge: "Conta pessoal",
    updateHint: "Você pode atualizar seus dados aqui.",
    previousOrdersTitle: "Pedidos anteriores",
    previousOrdersDescription: "Acompanhe seus pedidos anteriores e consulte facilmente os detalhes das suas compras.",
    securityTitle: "Seus dados estão seguros",
    securityDescription: "Você pode consultar e atualizar as informações da sua conta a qualquer momento.",
  },
};

export default function ProfileContent() {
  const dispatch = useAppDispatch();
  const router = useRouter();

  const user = useAppSelector(selectCurrentUser);

  const { t, language } = useTranslation();
  const labels = profileLabels[language];

  const [message, setMessage] = useState("");

  if (!user) {
    return (
      <main className={styles.page}>
        <div className={styles.empty}>
          <div className={styles.emptyIcon}>
            <UserRound size={32} />
          </div>

          <h2>{labels.loginRequired}</h2>
          <p>{labels.loginMessage}</p>

          <Link href="/account/login">
            {t.login}
            <ArrowLeft size={17} />
          </Link>
        </div>
      </main>
    );
  }

  const userInitial = user.name.trim().charAt(0).toUpperCase() || "U";

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);

    const updatedUser = {
      ...user,
      name: String(formData.get("name") ?? "").trim(),
      email: String(formData.get("email") ?? "").trim().toLowerCase(),
      phone: String(formData.get("phone") ?? "").trim(),
      city: String(formData.get("city") ?? "").trim(),
      address: String(formData.get("address") ?? "").trim(),
    };

    dispatch(
      updateProfile({
        name: updatedUser.name,
        email: updatedUser.email,
        phone: updatedUser.phone,
        city: updatedUser.city,
        address: updatedUser.address,
      })
    );

    localStorage.setItem("store-account", JSON.stringify(updatedUser));
    setMessage(labels.updated);
  };

  const handleLogout = () => {
    dispatch(logout());
    router.push("/account/login");
  };

  return (
    <main className={styles.page}>
      <section className={styles.container}>
        <div className={styles.breadcrumb}>
          <Link href="/">{t.home}</Link>
          <span>/</span>
          <span>{t.myAccount}</span>
        </div>

        <header className={styles.pageHeading}>
          <div>
            <span className={styles.eyebrow}>LUNEX ACCOUNT</span>
            <h1>{t.myAccount}</h1>
            <p>{labels.description}</p>
          </div>

          <button
            type="button"
            className={styles.logout}
            onClick={handleLogout}
          >
            <LogOut size={17} />
            {t.logout}
          </button>
        </header>

        <section className={styles.profileHero}>
          <div className={styles.heroMain}>
            <div className={styles.avatar}>
              {userInitial}
            </div>

            <div className={styles.heroInfo}>
              <span className={styles.welcome}>
                {labels.welcome}
              </span>

              <h2>{user.name}</h2>

              <p>
                <Mail size={15} />
                <span>{user.email}</span>
              </p>
            </div>
          </div>

          <div className={styles.accountBadge}>
            <ShieldCheck size={18} />
            <span>{labels.accountBadge}</span>
          </div>
        </section>

        <div className={styles.contentGrid}>
          <section className={styles.card}>
            <div className={styles.cardHeading}>
              <div className={styles.headingIcon}>
                <UserRound size={20} />
              </div>

              <div>
                <h2>{labels.personalInfo}</h2>
                <p>{labels.updateHint}</p>
              </div>
            </div>

            <form onSubmit={handleSubmit}>
              <div className={styles.formGrid}>
                <div className={styles.field}>
                  <label htmlFor="profile-name">
                    {labels.name}
                  </label>

                  <div className={styles.inputWrapper}>
                    <UserRound size={18} />
                    <input
                      id="profile-name"
                      name="name"
                      defaultValue={user.name}
                      required
                      minLength={3}
                    />
                  </div>
                </div>

                <div className={styles.field}>
                  <label htmlFor="profile-email">
                    {labels.email}
                  </label>

                  <div className={styles.inputWrapper}>
                    <Mail size={18} />
                    <input
                      id="profile-email"
                      name="email"
                      type="email"
                      defaultValue={user.email}
                      required
                      dir="ltr"
                    />
                  </div>
                </div>

                <div className={styles.field}>
                  <label htmlFor="profile-phone">
                    {labels.phone}
                  </label>

                  <div className={styles.inputWrapper}>
                    <Phone size={18} />
                    <input
                      id="profile-phone"
                      name="phone"
                      type="tel"
                      defaultValue={user.phone}
                      required
                      dir="ltr"
                    />
                  </div>
                </div>

                <div className={styles.field}>
                  <label htmlFor="profile-city">
                    {labels.city}
                  </label>

                  <div className={styles.inputWrapper}>
                    <MapPin size={18} />
                    <input
                      id="profile-city"
                      name="city"
                      defaultValue={user.city}
                      required
                    />
                  </div>
                </div>

                <div className={`${styles.field} ${styles.fullWidth}`}>
                  <label htmlFor="profile-address">
                    {labels.address}
                  </label>

                  <div
                    className={`${styles.inputWrapper} ${styles.textareaWrapper}`}
                  >
                    <MapPin size={18} />
                    <textarea
                      id="profile-address"
                      name="address"
                      defaultValue={user.address}
                      rows={3}
                      required
                    />
                  </div>
                </div>
              </div>

              {message && (
                <div className={styles.success}>
                  <ShieldCheck size={18} />
                  <p>{message}</p>
                </div>
              )}

              <div className={styles.formActions}>
                <button type="submit" className={styles.save}>
                  <Save size={18} />
                  {labels.save}
                </button>
              </div>
            </form>
          </section>

          <aside className={styles.sideColumn}>
            <div className={styles.sideCard}>
              <div className={styles.sideIcon}>
                <Package size={23} />
              </div>

              <h3>{labels.previousOrdersTitle}</h3>

              <p>{labels.previousOrdersDescription}</p>

              <Link href="/orders" className={styles.ordersLink}>
                {labels.previousOrders}
                <ArrowLeft size={17} />
              </Link>
            </div>

            <div className={styles.securityCard}>
              <div className={styles.securityIcon}>
                <ShieldCheck size={21} />
              </div>

              <div>
                <h3>{labels.securityTitle}</h3>
                <p>{labels.securityDescription}</p>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </main>
  );
}
