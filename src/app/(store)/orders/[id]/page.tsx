
import OrderDetailsContent from "@/components/home/OrderDetailsContent";
import TranslatedPageHeading from "@/components/layout/TranslatedPageHeading";

interface OrderDetailsPageProps {
  params: Promise<{ id: string }>;
}

export const instant = false;

export default async function OrderDetailsPage({
  params,
}: OrderDetailsPageProps) {
  const { id } = await params;

  return (
    <main style={{ padding: "40px 0" }}>
      <div className="container">
        <TranslatedPageHeading titleKey="orderDetailsTitle" className="pageTitle" />

        <OrderDetailsContent orderId={id} />
      </div>
    </main>
  );
}
