
import OrdersContent from "@/components/home/OrdersContent";
import TranslatedPageHeading from "@/components/layout/TranslatedPageHeading";

export default function OrdersPage() {
  return (
    <main style={{ padding: "40px 0" }}>
      <div className="container">
        <TranslatedPageHeading titleKey="ordersTitle" className="pageTitle" />

        <OrdersContent />
      </div>
    </main>
  );
}
