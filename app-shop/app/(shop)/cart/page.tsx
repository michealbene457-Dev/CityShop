"use client";

import { useCart } from "@/components/CartContext";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";

export default function CartPage() {
  const { items, totalCents, updateQuantity, removeItem, loading } = useCart();
  const { data: session } = useSession();
  const router = useRouter();
  const [checkingOut, setCheckingOut] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const hasPhysical = items.some((i) => i.type === "PHYSICAL");

  async function handleCheckout() {
    if (!session?.user) {
      router.push("/login?next=/cart");
      return;
    }
    setCheckingOut(true);
    setError(null);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // In a full build this would come from an address picker;
        // wired here to the placeholder id from the checkout route's flow.
        body: JSON.stringify({ shippingAddressId: hasPhysical ? "default" : undefined }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Checkout failed");
        return;
      }
      window.location.href = data.url;
    } finally {
      setCheckingOut(false);
    }
  }

  if (loading) return <p className="text-gray-500">Loading cart...</p>;

  if (items.length === 0) {
    return <p className="text-gray-500">Your cart is empty.</p>;
  }

  return (
    <div className="max-w-2xl">
      <h1 className="mb-6 text-2xl font-semibold">Your cart</h1>
      <div className="space-y-4">
        {items.map((item) => (
          <div key={item.id} className="card flex items-center justify-between">
            <div>
              <p className="font-medium">{item.name}</p>
              <p className="text-sm text-gray-500">
                {(item.priceCents / 100).toLocaleString(undefined, {
                  style: "currency",
                  currency: "USD",
                })}
                {item.type !== "SERVICE" && ` × ${item.quantity}`}
              </p>
            </div>
            <div className="flex items-center gap-3">
              {item.type !== "SERVICE" && (
                <input
                  type="number"
                  min={1}
                  value={item.quantity}
                  onChange={(e) => updateQuantity(item.id, Number(e.target.value))}
                  className="w-16 rounded-lg border border-gray-300 px-2 py-1"
                />
              )}
              <button
                onClick={() => removeItem(item.id)}
                className="text-sm text-red-500 hover:underline"
              >
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 flex items-center justify-between border-t pt-4">
        <p className="text-lg font-semibold">
          Total:{" "}
          {(totalCents / 100).toLocaleString(undefined, { style: "currency", currency: "USD" })}
        </p>
        <button className="btn-primary" onClick={handleCheckout} disabled={checkingOut}>
          {checkingOut ? "Redirecting..." : "Checkout"}
        </button>
      </div>
      {error && <p className="mt-2 text-sm text-red-500">{error}</p>}
    </div>
  );
}
