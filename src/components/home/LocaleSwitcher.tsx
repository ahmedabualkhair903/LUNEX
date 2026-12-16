
"use client";

import { useEffect, useRef } from "react";
import { Check, ChevronDown, Coins } from "lucide-react";

import { useAppDispatch, useAppSelector } from "@/store/hooks";

import {
  setLanguage,
  setCurrency,
  selectLanguage,
  selectCurrency,
} from "@/features/settings/settingsSlice";

import { languages, currencies } from "@/data/locale";
import { useTranslation } from "@/hooks/useTranslation";

import styles from "./LocaleSwitcher.module.css";

const languageFlags: Record<string, string> = {
  ar: "eg",
  en: "us",
  fr: "fr",
  es: "es",
  de: "de",
  tr: "tr",
  zh: "cn",
  ja: "jp",
  pt: "pt",
};

export default function LocaleSwitcher() {
  const dispatch = useAppDispatch();
  const { t } = useTranslation();

  const language = useAppSelector(selectLanguage);
  const currency = useAppSelector(selectCurrency);

  const languageMenuRef = useRef<HTMLDetailsElement>(null);
  const currencyMenuRef = useRef<HTMLDetailsElement>(null);

  const selectedLanguage = languages.find(
    (item) => item.code === language
  );

  const selectedCurrency = currencies.find(
    (item) => item.code === currency
  );

  useEffect(() => {
    function handleOutsideClick(event: PointerEvent) {
      const target = event.target;

      if (!(target instanceof Node)) return;

      if (
        languageMenuRef.current &&
        !languageMenuRef.current.contains(target)
      ) {
        languageMenuRef.current.open = false;
      }

      if (
        currencyMenuRef.current &&
        !currencyMenuRef.current.contains(target)
      ) {
        currencyMenuRef.current.open = false;
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        if (languageMenuRef.current) {
          languageMenuRef.current.open = false;
        }

        if (currencyMenuRef.current) {
          currencyMenuRef.current.open = false;
        }
      }
    }

    document.addEventListener("pointerdown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  return (
    <div className={styles.switcher}>
      <details className={styles.menu} ref={languageMenuRef}>
        <summary
          className={styles.languageButton}
          aria-label={t.language}
          title={selectedLanguage?.nativeName}
        >
          <span
            className={`fi fi-${languageFlags[language]}`}
            aria-hidden="true"
          />
          <ChevronDown size={13} />
        </summary>

        <div className={styles.dropdown}>
          <div className={styles.dropdownHeader}>
            <span>{t.language}</span>
            <span className={styles.dropdownHint}>
              {languages.length}
            </span>
          </div>

          <div className={styles.options}>
            {languages.map((item) => (
              <button
                key={item.code}
                type="button"
                className={`${styles.option} ${
                  language === item.code ? styles.activeOption : ""
                }`}
                onClick={() => {
                  dispatch(setLanguage(item.code));

                  if (languageMenuRef.current) {
                    languageMenuRef.current.open = false;
                  }
                }}
              >
                <span
                  className={`fi fi-${languageFlags[item.code]}`}
                  aria-hidden="true"
                />

                <span className={styles.optionName}>
                  {item.nativeName}
                </span>

                {language === item.code && (
                  <Check size={15} className={styles.check} />
                )}
              </button>
            ))}
          </div>
        </div>
      </details>

      <details className={styles.menu} ref={currencyMenuRef}>
        <summary
          className={styles.currencyButton}
          aria-label={t.currency}
          title={selectedCurrency?.name}
        >
          <Coins size={17} className={styles.currencyIcon} />

          <span>{currency}</span>

          <ChevronDown size={13} />
        </summary>

        <div className={`${styles.dropdown} ${styles.currencyDropdown}`}>
          <div className={styles.dropdownHeader}>
            <span>{t.currency}</span>
          </div>

          <div className={styles.options}>
            {currencies.map((item) => (
              <button
                key={item.code}
                type="button"
                className={`${styles.option} ${
                  currency === item.code ? styles.activeOption : ""
                }`}
                onClick={() => {
                  dispatch(setCurrency(item.code));

                  if (currencyMenuRef.current) {
                    currencyMenuRef.current.open = false;
                  }
                }}
              >
                <span className={styles.currencyCode}>
                  {item.code}
                </span>

                <span className={styles.optionName}>
                  {item.name}
                </span>

                <span className={styles.currencySymbol}>
                  {item.symbol}
                </span>

                {currency === item.code && (
                  <Check size={15} className={styles.check} />
                )}
              </button>
            ))}
          </div>
        </div>
      </details>
    </div>
  );
}
