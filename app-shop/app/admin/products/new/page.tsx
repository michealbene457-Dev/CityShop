"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type ProductType = "PHYSICAL" | "DIGITAL" | "SERVICE";

export default function NewProductPage() {
  const router = useRouter();
  const [type, setType] = useState<ProductType>("PHYSICAL");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError(null);

    const form = new FormData(e.currentTarget);
    const base = {
      type,
      name: form.get("name"),
      slug: form.get("slug"),
      description: form.get("description"),
      priceCents: Math.round(Number(form.get("price")) * 100),
      imageUrl: form.get("imageUrl") || undefined,
    };

    const typeData =
      type === "PHYSICAL"
        ? {
            physical: {
              stockCount: Number(form.get("stockCount")),
              weightGrams: Number(form.get("weightGrams")),
              shippingClass: "standard",
            },
          }
        : type === "DIGITAL"
        ? {
            digital: {
              fileKey: String(form.get("fileKey")),
              downloadLimit: Number(form.get("downloadLimit") || 5),
              licenseType: String(form.get("licenseType") || "personal"),
            },
          }
        : {
            service: {
              durationMinutes: Number(form.get("durationMinutes")),
              providerName: String(form.get("providerName") || ""),
              bufferMinutes: Number(form.get("bufferMinutes") || 0),
            },
          };

    const res = await fetch("/api/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...base, ...typeData }),
    });

    setBusy(false);
    if (!res.ok) {
      const data = await res.json();
      setError(JSON.stringify(data.error));
      return;
    }
    router.push("/admin/products");
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-lg">
      <h1 className="mb-6 text-2xl font-semibold">New product</h1>

      <label className="mb-1 block text-sm font-medium">Type</label>
      <select
        value={type}
        onChange={(e) => setType(e.target.value as ProductType)}
        className="mb-4 w-full rounded-lg border border-gray-300 px-3 py-2"
      >
        <option value="PHYSICAL">Physical</option>
        <option value="DIGITAL">Digital</option>
        <option value="SERVICE">Service</option>
      </select>

      <label className="mb-1 block text-sm font-medium">Name</label>
      <input name="name" required className="mb-4 w-full rounded-lg border border-gray-300 px-3 py-2" />

      <label className="mb-1 block text-sm font-medium">Slug (URL-friendly id)</label>
      <input name="slug" required className="mb-4 w-full rounded-lg border border-gray-300 px-3 py-2" />

      <label className="mb-1 block text-sm font-medium">Description</label>
      <textarea
        name="description"
        required
        rows={3}
        className="mb-4 w-full rounded-lg border border-gray-300 px-3 py-2"
      />

      <label className="mb-1 block text-sm font-medium">Price (USD)</label>
      <input
        name="price"
        type="number"
        step="0.01"
        required
        className="mb-4 w-full rounded-lg border border-gray-300 px-3 py-2"
      />

      <label className="mb-1 block text-sm font-medium">Image URL (optional)</label>
      <input name="imageUrl" className="mb-4 w-full rounded-lg border border-gray-300 px-3 py-2" />

      {type === "PHYSICAL" && (
        <>
          <label className="mb-1 block text-sm font-medium">Stock count</label>
          <input
            name="stockCount"
            type="number"
            required
            className="mb-4 w-full rounded-lg border border-gray-300 px-3 py-2"
          />
          <label className="mb-1 block text-sm font-medium">Weight (grams)</label>
          <input
            name="weightGrams"
            type="number"
            required
            className="mb-4 w-full rounded-lg border border-gray-300 px-3 py-2"
          />
        </>
      )}

      {type === "DIGITAL" && (
        <>
          <label className="mb-1 block text-sm font-medium">S3 file key</label>
          <input
            name="fileKey"
            required
            placeholder="products/my-ebook.pdf"
            className="mb-4 w-full rounded-lg border border-gray-300 px-3 py-2"
          />
          <label className="mb-1 block text-sm font-medium">Download limit</label>
          <input
            name="downloadLimit"
            type="number"
            defaultValue={5}
            className="mb-4 w-full rounded-lg border border-gray-300 px-3 py-2"
          />
          <label className="mb-1 block text-sm font-medium">License type</label>
          <input
            name="licenseType"
            defaultValue="personal"
            className="mb-4 w-full rounded-lg border border-gray-300 px-3 py-2"
          />
        </>
      )}

      {type === "SERVICE" && (
        <>
          <label className="mb-1 block text-sm font-medium">Duration (minutes)</label>
          <input
            name="durationMinutes"
            type="number"
            required
            className="mb-4 w-full rounded-lg border border-gray-300 px-3 py-2"
          />
          <label className="mb-1 block text-sm font-medium">Provider name</label>
          <input name="providerName" className="mb-4 w-full rounded-lg border border-gray-300 px-3 py-2" />
          <label className="mb-1 block text-sm font-medium">Buffer between bookings (minutes)</label>
          <input
            name="bufferMinutes"
            type="number"
            defaultValue={0}
            className="mb-4 w-full rounded-lg border border-gray-300 px-3 py-2"
          />
          <p className="mb-4 text-xs text-gray-400">
            Add bookable time slots afterward from the product's edit page.
          </p>
        </>
      )}

      {error && <p className="mb-4 text-sm text-red-500">{error}</p>}
      <button type="submit" disabled={busy} className="btn-primary w-full">
        {busy ? "Saving..." : "Create product"}
      </button>
    </form>
  );
}
