import Link from "next/link";

export default function CheckoutCancelPage() {
  return (
    <div>
      <h1 className="text-2xl font-semibold">Checkout canceled</h1>
      <p className="mt-2 text-gray-500">No charge was made. Your cart is still saved.</p>
      <Link href="/cart" className="btn-primary mt-4 inline-flex">
        Back to cart
      </Link>
    </div>
  );
}
