
"use client";

import { useEffect, useState } from "react";
import styles from "./BackToTopButton.module.css";

export default function BackToTopButton() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    function handleScroll() {
      setIsVisible(window.scrollY > 400);
    }

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  if (!isVisible) {
    return null;
  }

  return (
    <button
      type="button"
      className={styles.button}
      onClick={() =>
        window.scrollTo({
          top: 0,
          behavior: "smooth",
        })
      }
      aria-label="العودة إلى أعلى الصفحة"
      title="العودة إلى الأعلى"
    >
      <span aria-hidden="true">↑</span>
    </button>
  );
}
