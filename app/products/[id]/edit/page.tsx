/**
 * Edit Product Page
 * @spec Page for editing an existing product
 */

import { notFound } from "next/navigation";
import Navigation from "@/components/Navigation";
import EditProductForm from "@/components/EditProductForm";
import { Product } from "@/types/product";
import { db } from "@/lib/database";

// Disable caching to ensure fresh data
export const dynamic = "force-dynamic";
export const revalidate = 0;

async function getProduct(id: string): Promise<Product | null> {
  try {
    // Direct database access - ensure we're using the same singleton instance
    const product = await db.findById(id);
    return product;
  } catch (error) {
    console.error("Error fetching product:", error);
    return null;
  }
}

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await getProduct(id);

  if (!product) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Edit Product</h1>
          <p className="mt-2 text-sm text-gray-600">
            Update product information
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
          <EditProductForm product={product} productId={id} />
        </div>
      </main>
    </div>
  );
}
