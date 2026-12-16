
import CheckoutForm from "@/components/home/CheckoutForm";
import TranslatedPageHeading from "@/components/layout/TranslatedPageHeading";

export default function CheckoutPage() {
  return (
    <main style={{ padding: "40px 0" }}>
      <div className="container">
        <TranslatedPageHeading titleKey="checkout" className="pageTitle" />

        <CheckoutForm />
      </div>
    </main>
  );
}
