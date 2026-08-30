import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Image from "next/image";
import ProductActions from "@/components/ProductActions";

export const dynamic = "force-dynamic";

export default async function ProductPage({ params }: { params: { id: string } }) {
  const product = await prisma.product.findFirst({
    where: { OR: [{ id: params.id }, { slug: params.id }], active: true },
    include: {
      physical: true,
      digital: true,
      service: {
        include: { slots: { where: { booking: null }, orderBy: { startsAt: "asc" }, take: 20 } },
      },
    },
  });

  if (!product) notFound();

  return (
    <div className="grid gap-8 md:grid-cols-2">
      <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-gray-100">
        {product.imageUrl ? (
          <Image src={product.imageUrl} alt={product.name} fill className="object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center text-gray-400">No image</div>
        )}
      </div>

      <div>
        <h1 className="text-2xl font-semibold">{product.name}</h1>
        <p className="mt-2 text-xl text-gray-700">
          {(product.priceCents / 100).toLocaleString(undefined, {
            style: "currency",
            currency: product.currency.toUpperCase(),
          })}
        </p>
        <p className="mt-4 text-gray-600">{product.description}</p>

        {product.type === "PHYSICAL" && product.physical && (
          <p className="mt-4 text-sm text-gray-500">
            {product.physical.stockCount > 0
              ? `${product.physical.stockCount} in stock`
              : "Out of stock"}
          </p>
        )}

        {product.type === "DIGITAL" && product.digital && (
          <p className="mt-4 text-sm text-gray-500">
            Instant download after purchase · {product.digital.licenseType} license
          </p>
        )}

        <ProductActions product={product as any} />
      </div>
    </div>
  );
}
