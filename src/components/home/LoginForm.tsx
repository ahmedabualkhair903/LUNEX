
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { useAppDispatch } from "@/store/hooks";
import { login } from "@/features/auth/authSlice";
import type { User } from "@/types/user";

import { verifyPassword } from "@/lib/password";
import { useTranslation } from "@/hooks/useTranslation";
import type { LanguageCode } from "@/types/locale";

import styles from "./LoginForm.module.css";

type StoredAccount = User & {
  passwordHash?: string;
  passwordSalt?: string;
};

const loginLabels: Record<LanguageCode, {
  description: string;
  email: string;
  password: string;
  noAccount: string;
  createAccount: string;
  noSavedAccount: string;
  invalidCredentials: string;
  oldAccount: string;
  error: string;
}> = {
  ar: {
    description: "أدخل بياناتك للمتابعة إلى حسابك.",
    email: "البريد الإلكتروني",
    password: "كلمة المرور",
    noAccount: "ليس لديك حساب؟",
    createAccount: "إنشاء حساب",
    noSavedAccount: "لا يوجد حساب مسجل. أنشئ حسابًا جديدًا أولًا.",
    invalidCredentials: "البريد الإلكتروني أو كلمة المرور غير صحيحة.",
    oldAccount: "هذا الحساب قديم ولا يحتوي على كلمة مرور. أنشئ حسابًا جديدًا.",
    error: "حدث خطأ أثناء تسجيل الدخول. حاول مرة أخرى.",
  },
  en: {
    description: "Enter your details to access your account.",
    email: "Email Address",
    password: "Password",
    noAccount: "Don't have an account?",
    createAccount: "Create Account",
    noSavedAccount: "No registered account found. Please create an account first.",
    invalidCredentials: "The email or password is incorrect.",
    oldAccount: "This is an older account without a password. Please create a new account.",
    error: "Something went wrong. Please try again.",
  },
  fr: {
    description: "Entrez vos informations pour accéder à votre compte.",
    email: "Adresse e-mail",
    password: "Mot de passe",
    noAccount: "Vous n'avez pas de compte ?",
    createAccount: "Créer un compte",
    noSavedAccount: "Aucun compte enregistré. Veuillez d'abord créer un compte.",
    invalidCredentials: "L'adresse e-mail ou le mot de passe est incorrect.",
    oldAccount: "Ce compte ancien ne possède pas de mot de passe. Créez un nouveau compte.",
    error: "Une erreur s'est produite. Veuillez réessayer.",
  },
  es: {
    description: "Introduce tus datos para acceder a tu cuenta.",
    email: "Correo electrónico",
    password: "Contraseña",
    noAccount: "¿No tienes una cuenta?",
    createAccount: "Crear cuenta",
    noSavedAccount: "No hay ninguna cuenta registrada. Crea una cuenta primero.",
    invalidCredentials: "El correo electrónico o la contraseña son incorrectos.",
    oldAccount: "Esta cuenta antigua no tiene contraseña. Crea una cuenta nueva.",
    error: "Ocurrió un error. Inténtalo de nuevo.",
  },
  de: {
    description: "Gib deine Daten ein, um auf dein Konto zuzugreifen.",
    email: "E-Mail-Adresse",
    password: "Passwort",
    noAccount: "Du hast noch kein Konto?",
    createAccount: "Konto erstellen",
    noSavedAccount: "Kein registriertes Konto gefunden. Bitte erstelle zuerst ein Konto.",
    invalidCredentials: "E-Mail-Adresse oder Passwort ist falsch.",
    oldAccount: "Dieses ältere Konto hat kein Passwort. Bitte erstelle ein neues Konto.",
    error: "Ein Fehler ist aufgetreten. Bitte versuche es erneut.",
  },
  tr: {
    description: "Hesabınıza erişmek için bilgilerinizi girin.",
    email: "E-posta adresi",
    password: "Şifre",
    noAccount: "Hesabınız yok mu?",
    createAccount: "Hesap oluştur",
    noSavedAccount: "Kayıtlı hesap bulunamadı. Önce bir hesap oluşturun.",
    invalidCredentials: "E-posta adresi veya şifre yanlış.",
    oldAccount: "Bu eski hesapta şifre bulunmuyor. Yeni bir hesap oluşturun.",
    error: "Bir hata oluştu. Lütfen tekrar deneyin.",
  },
  zh: {
    description: "请输入您的账户信息。",
    email: "电子邮箱",
    password: "密码",
    noAccount: "还没有账户？",
    createAccount: "创建账户",
    noSavedAccount: "未找到已注册账户，请先创建账户。",
    invalidCredentials: "电子邮箱或密码不正确。",
    oldAccount: "此旧账户没有密码，请创建新账户。",
    error: "发生错误，请重试。",
  },
  ja: {
    description: "アカウントにアクセスするために情報を入力してください。",
    email: "メールアドレス",
    password: "パスワード",
    noAccount: "アカウントをお持ちでないですか？",
    createAccount: "アカウントを作成",
    noSavedAccount: "登録済みのアカウントがありません。先に作成してください。",
    invalidCredentials: "メールアドレスまたはパスワードが正しくありません。",
    oldAccount: "この古いアカウントにはパスワードがありません。新しいアカウントを作成してください。",
    error: "エラーが発生しました。もう一度お試しください。",
  },
  pt: {
    description: "Digite seus dados para acessar sua conta.",
    email: "Endereço de e-mail",
    password: "Senha",
    noAccount: "Não tem uma conta?",
    createAccount: "Criar conta",
    noSavedAccount: "Nenhuma conta registrada. Crie uma conta primeiro.",
    invalidCredentials: "O e-mail ou a senha estão incorretos.",
    oldAccount: "Esta conta antiga não possui senha. Crie uma nova conta.",
    error: "Ocorreu um erro. Tente novamente.",
  },
};

export default function LoginForm() {
  const dispatch = useAppDispatch();
  const router = useRouter();

  const { t, language } = useTranslation();
  const labels = loginLabels[language];

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      const normalizedEmail = email.trim().toLowerCase();
      const savedAccount = localStorage.getItem("store-account");

      if (!savedAccount) {
        setError(labels.noSavedAccount);
        return;
      }

      const user = JSON.parse(savedAccount) as StoredAccount;

      if (!user.passwordHash || !user.passwordSalt) {
        setError(labels.oldAccount);
        return;
      }

      if (user.email.toLowerCase() !== normalizedEmail) {
        setError(labels.invalidCredentials);
        return;
      }

      const isValid = await verifyPassword(
        password,
        user.passwordSalt,
        user.passwordHash,
      );

      if (!isValid) {
        setError(labels.invalidCredentials);
        return;
      }

      const {
        passwordHash: _passwordHash,
        passwordSalt: _passwordSalt,
        ...safeUser
      } = user;

      dispatch(login(safeUser));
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
            {language === "ar" ? "مرحبًا بعودتك" : "WELCOME BACK"}
          </span>

          <h1>{t.login}</h1>
          <p>{labels.description}</p>
        </div>

        <div className={styles.field}>
          <label htmlFor="login-email">{labels.email}</label>

          <div className={styles.inputWrapper}>
            <span className={styles.inputIcon} aria-hidden="true">@</span>

            <input
              id="login-email"
              type="email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                setError("");
              }}
              placeholder="example@email.com"
              autoComplete="email"
              required
            />
          </div>
        </div>

        <div className={styles.field}>
          <label htmlFor="login-password">{labels.password}</label>

          <input
            id="login-password"
            type="password"
            value={password}
            onChange={(event) => {
              setPassword(event.target.value);
              setError("");
            }}
            placeholder="••••••••"
            autoComplete="current-password"
            required
          />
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
          {isSubmitting ? "..." : t.login}
          <span aria-hidden="true">
            {language === "ar" ? "←" : "→"}
          </span>
        </button>

        <div className={styles.footer}>
          <span>{labels.noAccount}</span>
          <Link href="/account/register">{labels.createAccount}</Link>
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
