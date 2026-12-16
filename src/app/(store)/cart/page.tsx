
import CartContent from "@/components/home/CartContent";
import TranslatedPageHeading from "@/components/layout/TranslatedPageHeading";

export default function CartPage() {
  return (
    <main
      style={{
        maxWidth: "1200px",
        margin: "0 auto",
        padding: "40px 20px",
      }}
    >
      <header style={{ marginBottom: "30px" }}>
        <TranslatedPageHeading titleKey="cartTitle" descriptionKey="cartDescription" />
      </header>

      <CartContent />
    </main>
  );
}
