
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { useAppDispatch } from "@/store/hooks";
import { login } from "@/features/auth/authSlice";
import type { User } from "@/types/user";

import { hashPassword } from "@/lib/password";
import type { LanguageCode } from "@/types/locale";
import { useTranslation } from "@/hooks/useTranslation";

import styles from "./RegisterForm.module.css";

type StoredAccount = User & {
  passwordHash?: string;
  passwordSalt?: string;
};

const registerLabels: Record<LanguageCode, {
  description: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  address: string;
  password: string;
  confirmPassword: string;
  passwordMismatch: string;
  passwordTooShort: string;
  alreadyHaveAccount: string;
  createAccount: string;
  login: string;
  emailExists: string;
  error: string;
}> = {
  ar: {
    description: "أدخل بياناتك لإنشاء حسابك في المتجر.",
    name: "الاسم بالكامل",
    email: "البريد الإلكتروني",
    phone: "رقم الهاتف",
    city: "المدينة",
    address: "العنوان بالتفصيل",
    password: "كلمة المرور",
    confirmPassword: "تأكيد كلمة المرور",
    passwordMismatch: "كلمتا المرور غير متطابقتين.",
    passwordTooShort: "كلمة المرور يجب ألا تقل عن 8 أحرف.",
    alreadyHaveAccount: "لديك حساب بالفعل؟",
    createAccount: "إنشاء الحساب",
    login: "تسجيل الدخول",
    emailExists: "هذا البريد الإلكتروني مسجل بالفعل.",
    error: "حدث خطأ أثناء إنشاء الحساب. حاول مرة أخرى.",
  },
  en: {
    description: "Enter your details to create your store account.",
    name: "Full Name",
    email: "Email Address",
    phone: "Phone Number",
    city: "City",
    address: "Full Address",
    password: "Password",
    confirmPassword: "Confirm Password",
    passwordMismatch: "Passwords do not match.",
    passwordTooShort: "Password must be at least 8 characters.",
    alreadyHaveAccount: "Already have an account?",
    createAccount: "Create Account",
    login: "Log In",
    emailExists: "This email address is already registered.",
    error: "Something went wrong. Please try again.",
  },
  fr: {
    description: "Entrez vos informations pour créer votre compte.",
    name: "Nom complet",
    email: "Adresse e-mail",
    phone: "Numéro de téléphone",
    city: "Ville",
    address: "Adresse complète",
    password: "Mot de passe",
    confirmPassword: "Confirmer le mot de passe",
    passwordMismatch: "Les mots de passe ne correspondent pas.",
    passwordTooShort: "Le mot de passe doit contenir au moins 8 caractères.",
    alreadyHaveAccount: "Vous avez déjà un compte ?",
    createAccount: "Créer le compte",
    login: "Se connecter",
    emailExists: "Cette adresse e-mail est déjà enregistrée.",
    error: "Une erreur s'est produite. Veuillez réessayer.",
  },
  es: {
    description: "Introduce tus datos para crear tu cuenta en la tienda.",
    name: "Nombre completo",
    email: "Correo electrónico",
    phone: "Número de teléfono",
    city: "Ciudad",
    address: "Dirección completa",
    password: "Contraseña",
    confirmPassword: "Confirmar contraseña",
    passwordMismatch: "Las contraseñas no coinciden.",
    passwordTooShort: "La contraseña debe tener al menos 8 caracteres.",
    alreadyHaveAccount: "¿Ya tienes una cuenta?",
    createAccount: "Crear cuenta",
    login: "Iniciar sesión",
    emailExists: "Este correo electrónico ya está registrado.",
    error: "Ocurrió un error. Inténtalo de nuevo.",
  },
  de: {
    description: "Gib deine Daten ein, um dein Konto zu erstellen.",
    name: "Vollständiger Name",
    email: "E-Mail-Adresse",
    phone: "Telefonnummer",
    city: "Stadt",
    address: "Vollständige Adresse",
    password: "Passwort",
    confirmPassword: "Passwort bestätigen",
    passwordMismatch: "Die Passwörter stimmen nicht überein.",
    passwordTooShort: "Das Passwort muss mindestens 8 Zeichen lang sein.",
    alreadyHaveAccount: "Du hast bereits ein Konto?",
    createAccount: "Konto erstellen",
    login: "Anmelden",
    emailExists: "Diese E-Mail-Adresse ist bereits registriert.",
    error: "Ein Fehler ist aufgetreten. Bitte versuche es erneut.",
  },
  tr: {
    description: "Mağaza hesabınızı oluşturmak için bilgilerinizi girin.",
    name: "Ad Soyad",
    email: "E-posta adresi",
    phone: "Telefon numarası",
    city: "Şehir",
    address: "Açık adres",
    password: "Şifre",
    confirmPassword: "Şifreyi onayla",
    passwordMismatch: "Şifreler eşleşmiyor.",
    passwordTooShort: "Şifre en az 8 karakter olmalıdır.",
    alreadyHaveAccount: "Zaten bir hesabınız var mı?",
    createAccount: "Hesap oluştur",
    login: "Giriş yap",
    emailExists: "Bu e-posta adresi zaten kayıtlı.",
    error: "Bir hata oluştu. Lütfen tekrar deneyin.",
  },
  zh: {
    description: "请输入您的信息以创建商店账户。",
    name: "姓名",
    email: "电子邮箱",
    phone: "电话号码",
    city: "城市",
    address: "详细地址",
    password: "密码",
    confirmPassword: "确认密码",
    passwordMismatch: "两次输入的密码不一致。",
    passwordTooShort: "密码至少需要 8 个字符。",
    alreadyHaveAccount: "已经有账户了吗？",
    createAccount: "创建账户",
    login: "登录",
    emailExists: "此电子邮箱已经注册。",
    error: "发生错误，请重试。",
  },
  ja: {
    description: "ストアアカウントを作成するために情報を入力してください。",
    name: "氏名",
    email: "メールアドレス",
    phone: "電話番号",
    city: "市区町村",
    address: "詳細な住所",
    password: "パスワード",
    confirmPassword: "パスワードの確認",
    passwordMismatch: "パスワードが一致しません。",
    passwordTooShort: "パスワードは8文字以上で入力してください。",
    alreadyHaveAccount: "すでにアカウントをお持ちですか？",
    createAccount: "アカウントを作成",
    login: "ログイン",
    emailExists: "このメールアドレスはすでに登録されています。",
    error: "エラーが発生しました。もう一度お試しください。",
  },
  pt: {
    description: "Insira seus dados para criar sua conta na loja.",
    name: "Nome completo",
    email: "Endereço de e-mail",
    phone: "Número de telefone",
    city: "Cidade",
    address: "Endereço completo",
    password: "Senha",
    confirmPassword: "Confirmar senha",
    passwordMismatch: "As senhas não correspondem.",
    passwordTooShort: "A senha deve ter pelo menos 8 caracteres.",
    alreadyHaveAccount: "Já tem uma conta?",
    createAccount: "Criar conta",
    login: "Entrar",
    emailExists: "Este endereço de e-mail já está registrado.",
    error: "Ocorreu um erro. Tente novamente.",
  },
};

export default function RegisterForm() {
  const dispatch = useAppDispatch();
  const router = useRouter();

  const { t, language } = useTranslation();
  const labels = registerLabels[language];

  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    const formData = new FormData(event.currentTarget);

    const name = String(formData.get("name") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim().toLowerCase();
    const phone = String(formData.get("phone") ?? "").trim();
    const city = String(formData.get("city") ?? "").trim();
    const address = String(formData.get("address") ?? "").trim();
    const password = String(formData.get("password") ?? "");
    const confirmPassword = String(formData.get("confirmPassword") ?? "");

    if (password.length < 8) {
      setError(labels.passwordTooShort);
      return;
    }

    if (password !== confirmPassword) {
      setError(labels.passwordMismatch);
      return;
    }

    setIsSubmitting(true);

    try {
      const existingAccount = localStorage.getItem("store-account");

      if (existingAccount) {
        const savedUser = JSON.parse(existingAccount) as StoredAccount;

        if (
          savedUser.email.toLowerCase() === email &&
          savedUser.passwordHash &&
          savedUser.passwordSalt
        ) {
          setError(labels.emailExists);
          return;
        }
      }

      const user: User = {
        id: crypto.randomUUID(),
        name,
        email,
        phone,
        city,
        address,
        createdAt: new Date().toISOString(),
      };

      const credentials = await hashPassword(password);

      const storedAccount: StoredAccount = {
        ...user,
        ...credentials,
      };

      localStorage.setItem("store-account", JSON.stringify(storedAccount));

      dispatch(login(user));
      router.push("/account/profile");
    } catch {
      setError(labels.error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className={styles.page} dir={language === "ar" ? "rtl" : "ltr"}>
      <form className={styles.form} onSubmit={handleSubmit}>
        <div className={styles.brand}>
          <span className={styles.brandMark}>L</span>
          <span className={styles.brandName}>LUNEX</span>
        </div>

        <div className={styles.heading}>
          <span className={styles.eyebrow}>
            {language === "ar" ? "انضم إلى عالمنا" : "JOIN OUR COMMUNITY"}
          </span>

          <h1>{t.register}</h1>
          <p>{labels.description}</p>
        </div>

        <div className={styles.fieldsGrid}>
          <div className={styles.field}>
            <label htmlFor="register-name">{labels.name}</label>
            <input
              id="register-name"
              name="name"
              type="text"
              placeholder={labels.name}
              autoComplete="name"
              required
              minLength={3}
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="register-email">{labels.email}</label>
            <input
              id="register-email"
              name="email"
              type="email"
              placeholder="example@email.com"
              autoComplete="email"
              required
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="register-phone">{labels.phone}</label>
            <input
              id="register-phone"
              name="phone"
              type="tel"
              placeholder={labels.phone}
              autoComplete="tel"
              required
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="register-city">{labels.city}</label>
            <input
              id="register-city"
              name="city"
              type="text"
              placeholder={labels.city}
              autoComplete="address-level2"
              required
            />
          </div>

          <div className={`${styles.field} ${styles.fullWidth}`}>
            <label htmlFor="register-address">{labels.address}</label>
            <textarea
              id="register-address"
              name="address"
              rows={3}
              placeholder={labels.address}
              autoComplete="street-address"
              required
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="register-password">{labels.password}</label>
            <input
              id="register-password"
              name="password"
              type="password"
              placeholder="••••••••"
              autoComplete="new-password"
              minLength={8}
              required
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="register-confirm-password">
              {labels.confirmPassword}
            </label>
            <input
              id="register-confirm-password"
              name="confirmPassword"
              type="password"
              placeholder="••••••••"
              autoComplete="new-password"
              minLength={8}
              required
            />
          </div>
        </div>

        {error && (
          <p className={styles.error} role="alert">
            {error}
          </p>
        )}

        <button
          className={styles.submitButton}
          type="submit"
          disabled={isSubmitting}
        >
          {isSubmitting ? "..." : labels.createAccount}
          <span aria-hidden="true">
            {language === "ar" ? "←" : "→"}
          </span>
        </button>

        <div className={styles.footer}>
          <span>{labels.alreadyHaveAccount}</span>
          <Link href="/account/login">{labels.login}</Link>
        </div>

        <div className={styles.bottomLine}>
          <span />
          <span>LUNEX STORE</span>
          <span />
        </div>
      </form>
    </main>
  );
}
