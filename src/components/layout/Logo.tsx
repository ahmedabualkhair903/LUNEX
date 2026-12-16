
"use client";

import Link from "next/link";
import { useAppSelector } from "@/store/hooks";
import { selectStoreSettings } from "@/features/storeSettings/storeSettingsSlice";

import styles from "./Logo.module.css";

export default function Logo() {
  const { storeName } = useAppSelector(selectStoreSettings);

  const name = storeName.trim() || "LUNEX";
  const firstPart = name.slice(0, -1);
  const lastCharacter = name.slice(-1);

  return (
    <Link
      href="/"
      className={styles.logo}
      aria-label={`${name} Home`}
    >
      <svg
        className={styles.mark}
        viewBox="0 0 52 52"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="lunexGradient" x1="5" y1="5" x2="47" y2="47">
            <stop offset="0%" stopColor="#F9D98B" />
            <stop offset="55%" stopColor="#E9B957" />
            <stop offset="100%" stopColor="#A9C9FF" />
          </linearGradient>
        </defs>

        <rect
          x="2"
          y="2"
          width="48"
          height="48"
          rx="15"
          fill="#243650"
          stroke="rgba(255,255,255,0.13)"
        />

        <path
          d="M16 13V36H34"
          stroke="url(#lunexGradient)"
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        <path
          d="M21 29L36 14"
          stroke="url(#lunexGradient)"
          strokeWidth="4.5"
          strokeLinecap="round"
        />

        <path
          d="M34 14H39V19"
          stroke="#F9D98B"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        <circle cx="39" cy="35" r="2" fill="#F9D98B" />
        <circle cx="12" cy="12" r="1.5" fill="#A9C9FF" />
      </svg>

      <span className={styles.name}>
        {firstPart}
        <span>{lastCharacter}</span>
      </span>
    </Link>
  );
}
