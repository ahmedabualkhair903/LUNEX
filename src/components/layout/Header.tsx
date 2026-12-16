
import Logo from "./Logo";
import SearchBar from "./SearchBar";
import HeaderActions from "./HeaderActions";
import CategoryNavigation from "./CategoryNavigation";
import MobileMenu from "./MobileMenu";
import styles from "./Header.module.css";

export default function Header() {
  return (
    <header className={styles.header}>
      <div className={styles.topBar}>
        <div className={styles.topPromotions}>
          <span className={styles.promotion}>
            <span className={styles.promotionIcon}>✦</span>
            Exclusive Shopping Deals
          </span>

          <span className={styles.promotion}>
            <span className={styles.promotionIcon}>✧</span>
            Discover What&apos;s New
          </span>
        </div>
      </div>

      <div className={styles.mainBar}>
        <div className={styles.logoWrapper}>
          <MobileMenu />
          <Logo />
        </div>

        <div className={styles.searchWrapper}>
          <SearchBar />
        </div>

        <div className={styles.actionsWrapper}>
          <HeaderActions />
        </div>
      </div>

      <div className={styles.bottomBar}>
        <CategoryNavigation />
      </div>
    </header>
  );
}
