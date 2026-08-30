import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user || (session.user as any).role !== "ADMIN") {
    redirect("/login?next=/admin/products");
  }

  const products = await prisma.product.findMany({
    include: { physical: true, digital: true, service: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Products</h1>
        <Link href="/admin/products/new" className="btn-primary">
          + New product
        </Link>
      </div>

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left text-gray-500">
            <tr>
              <th className="px-4 py-2">Name</th>
              <th className="px-4 py-2">Type</th>
              <th className="px-4 py-2">Price</th>
              <th className="px-4 py-2">Status</th>
              <th className="px-4 py-2">Detail</th>
              <th className="px-4 py-2"></th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id} className="border-t">
                <td className="px-4 py-2 font-medium">{p.name}</td>
                <td className="px-4 py-2">{p.type}</td>
                <td className="px-4 py-2">${(p.priceCents / 100).toFixed(2)}</td>
                <td className="px-4 py-2">{p.active ? "Active" : "Inactive"}</td>
                <td className="px-4 py-2 text-gray-500">
                  {p.type === "PHYSICAL" && `${p.physical?.stockCount ?? 0} in stock`}
                  {p.type === "DIGITAL" && (p.digital?.licenseType ?? "")}
                  {p.type === "SERVICE" && `${p.service?.durationMinutes ?? 0} min`}
                </td>
                <td className="px-4 py-2 text-right">
                  <Link href={`/admin/products/${p.id}/edit`} className="text-brand-600 hover:underline">
                    Edit
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
