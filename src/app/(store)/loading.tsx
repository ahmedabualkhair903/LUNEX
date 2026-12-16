
import styles from "./Loading.module.css";

export default function Loading() {
  return (
    <main className={styles.loading}>
      <div className={styles.brand}>LUNEX</div>

      <div className={styles.spinner} />

      <p className={styles.message}>جاري تحميل المتجر...</p>

      <div className={styles.skeleton}>
        <div className={styles.skeletonTitle} />

        <div className={styles.grid}>
          {Array.from({ length: 8 }).map((_, index) => (
            <div className={styles.card} key={index}>
              <div className={styles.image} />
              <div className={styles.line} />
              <div className={styles.shortLine} />
              <div className={styles.price} />
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
