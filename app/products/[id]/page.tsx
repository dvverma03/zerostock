/**
 * Product Detail Page
 * @spec Page displaying product details with edit/delete options
 */

import { notFound } from "next/navigation";
import Navigation from "@/components/Navigation";
import ProductActions from "@/components/ProductActions";
import { Product } from "@/types/product";

import { db } from "@/lib/database";

// Disable caching to ensure fresh data
export const dynamic = "force-dynamic";
export const revalidate = 0;

async function getProduct(id: string): Promise<Product | null> {
  try {
    // Direct database access - using the global singleton instance
    const product = await db.findById(id);
    return product;
  } catch (error) {
    console.error("Error fetching product:", error);
    return null;
  }
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await getProduct(id);

  if (!product) {
    notFound();
  }

  const isLowStock = product.quantity < 10;
  const isOutOfStock = product.quantity === 0;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                {product.name}
              </h1>
              <p className="mt-2 text-sm text-gray-500">
                Created: {new Date(product.createdAt).toLocaleDateString()}
              </p>
            </div>
            <span
              className={`px-3 py-1 text-sm font-medium rounded ${
                isOutOfStock
                  ? "bg-red-100 text-red-800"
                  : isLowStock
                    ? "bg-yellow-100 text-yellow-800"
                    : "bg-green-100 text-green-800"
              }`}
            >
              {isOutOfStock
                ? "Out of Stock"
                : isLowStock
                  ? "Low Stock"
                  : "In Stock"}
            </span>
          </div>

          <div className="space-y-6">
            <div>
              <h2 className="text-sm font-medium text-gray-500 mb-1">
                Description
              </h2>
              <p className="text-gray-900">{product.description}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h2 className="text-sm font-medium text-gray-500 mb-1">
                  Price
                </h2>
                <p className="text-2xl font-bold text-gray-900">
                  ${product.price.toFixed(2)}
                </p>
              </div>

              <div>
                <h2 className="text-sm font-medium text-gray-500 mb-1">
                  Quantity
                </h2>
                <p className="text-2xl font-bold text-gray-900">
                  {product.quantity}
                </p>
              </div>

              <div>
                <h2 className="text-sm font-medium text-gray-500 mb-1">
                  Category
                </h2>
                <p className="text-lg text-gray-900">{product.category}</p>
              </div>

              <div>
                <h2 className="text-sm font-medium text-gray-500 mb-1">SKU</h2>
                <p className="text-lg font-mono text-gray-900">{product.sku}</p>
              </div>
            </div>

            <div className="pt-6 border-t border-gray-200">
              <ProductActions product={product} />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
