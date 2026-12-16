
import WishlistContent from "@/components/home/WishlistContent";
import TranslatedPageHeading from "@/components/layout/TranslatedPageHeading";

export default function WishlistPage() {
  return (
    <main style={{ padding: "40px 0" }}>
      <div className="container">
        <TranslatedPageHeading titleKey="wishlistTitle" className="pageTitle" />

        <WishlistContent />
      </div>
    </main>
  );
}
