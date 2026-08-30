import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function CheckoutSuccessPage({
  searchParams,
}: {
  searchParams: { order?: string };
}) {
  if (!searchParams.order) {
    return <p>No order reference found.</p>;
  }

  const order = await prisma.order.findUnique({
    where: { id: searchParams.order },
    include: { items: { include: { product: true } } },
  });

  if (!order) return <p>Order not found.</p>;

  return (
    <div className="max-w-xl">
      <h1 className="text-2xl font-semibold text-green-700">
        {order.status === "PENDING" ? "Confirming your payment..." : "Thanks for your order!"}
      </h1>
      <p className="mt-2 text-gray-500">Order #{order.id.slice(-8).toUpperCase()}</p>

      <div className="mt-6 space-y-3">
        {order.items.map((item) => (
          <div key={item.id} className="card">
            <p className="font-medium">{item.product.name}</p>
            {item.type === "DIGITAL" && (
              <p className="mt-1 text-sm">
                {item.downloadUrl ? (
                  <a href={item.downloadUrl} className="text-brand-600 hover:underline">
                    Download now →
                  </a>
                ) : (
                  "Preparing your download link..."
                )}
              </p>
            )}
            {item.type === "PHYSICAL" && (
              <p className="mt-1 text-sm text-gray-500">
                {item.trackingNumber
                  ? `Tracking: ${item.trackingNumber}`
                  : "We'll email tracking info once it ships."}
              </p>
            )}
            {item.type === "SERVICE" && (
              <p className="mt-1 text-sm text-gray-500">Your booking is confirmed.</p>
            )}
          </div>
        ))}
      </div>

      {order.status === "PENDING" && (
        <p className="mt-4 text-sm text-gray-400">
          This page will update once Stripe confirms payment (usually within a few seconds —
          refresh if it doesn't update automatically).
        </p>
      )}
    </div>
  );
}
