"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

export default function EditProductPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [product, setProduct] = useState<any>(null);
  const [slotStart, setSlotStart] = useState("");
  const [slotEnd, setSlotEnd] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch(`/api/products/${id}`)
      .then((r) => r.json())
      .then((d) => setProduct(d.product));
  }, [id]);

  if (!product) return <p className="text-gray-500">Loading...</p>;

  async function handleSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    const form = new FormData(e.currentTarget);
    await fetch(`/api/products/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.get("name"),
        description: form.get("description"),
        priceCents: Math.round(Number(form.get("price")) * 100),
        imageUrl: form.get("imageUrl") || undefined,
        active: form.get("active") === "on",
      }),
    });
    setBusy(false);
    router.push("/admin/products");
  }

  async function handleAddSlot() {
    if (!slotStart || !slotEnd) return;
    await fetch(`/api/products/${id}/slots`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slots: [{ startsAt: slotStart, endsAt: slotEnd }] }),
    });
    setSlotStart("");
    setSlotEnd("");
    const res = await fetch(`/api/products/${id}`);
    setProduct((await res.json()).product);
  }

  return (
    <div className="max-w-lg">
      <h1 className="mb-6 text-2xl font-semibold">Edit {product.name}</h1>

      <form onSubmit={handleSave}>
        <label className="mb-1 block text-sm font-medium">Name</label>
        <input
          name="name"
          defaultValue={product.name}
          className="mb-4 w-full rounded-lg border border-gray-300 px-3 py-2"
        />

        <label className="mb-1 block text-sm font-medium">Description</label>
        <textarea
          name="description"
          defaultValue={product.description}
          rows={3}
          className="mb-4 w-full rounded-lg border border-gray-300 px-3 py-2"
        />

        <label className="mb-1 block text-sm font-medium">Price (USD)</label>
        <input
          name="price"
          type="number"
          step="0.01"
          defaultValue={(product.priceCents / 100).toFixed(2)}
          className="mb-4 w-full rounded-lg border border-gray-300 px-3 py-2"
        />

        <label className="mb-1 block text-sm font-medium">Image URL</label>
        <input
          name="imageUrl"
          defaultValue={product.imageUrl ?? ""}
          className="mb-4 w-full rounded-lg border border-gray-300 px-3 py-2"
        />

        <label className="mb-4 flex items-center gap-2 text-sm">
          <input type="checkbox" name="active" defaultChecked={product.active} />
          Active (visible in catalog)
        </label>

        <button type="submit" disabled={busy} className="btn-primary w-full">
          {busy ? "Saving..." : "Save changes"}
        </button>
      </form>

      {product.type === "SERVICE" && (
        <div className="mt-8 border-t pt-6">
          <h2 className="mb-3 font-medium">Bookable slots</h2>
          <div className="mb-4 flex gap-2">
            <input
              type="datetime-local"
              value={slotStart}
              onChange={(e) => setSlotStart(e.target.value)}
              className="rounded-lg border border-gray-300 px-2 py-1 text-sm"
            />
            <input
              type="datetime-local"
              value={slotEnd}
              onChange={(e) => setSlotEnd(e.target.value)}
              className="rounded-lg border border-gray-300 px-2 py-1 text-sm"
            />
            <button onClick={handleAddSlot} type="button" className="btn-primary text-sm">
              Add slot
            </button>
          </div>
          <ul className="space-y-1 text-sm text-gray-600">
            {product.service?.slots?.map((s: any) => (
              <li key={s.id}>
                {new Date(s.startsAt).toLocaleString()} – {new Date(s.endsAt).toLocaleTimeString()}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
