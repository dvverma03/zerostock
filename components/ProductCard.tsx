/**
 * Product Card Component
 * @spec Displays product information in a card format
 */

import Link from "next/link";
import { Product } from "@/types/product";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const isLowStock = product.quantity < 10;
  const isOutOfStock = product.quantity === 0;

  return (
    <Link href={`/products/${product.id}`}>
      <div className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow p-6 border border-gray-200 hover:border-blue-300 cursor-pointer">
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-lg font-semibold text-gray-900 truncate">
            {product.name}
          </h3>
          <span
            className={`px-2 py-1 text-xs font-medium rounded ${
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

        <p className="text-sm text-gray-600 mb-3 line-clamp-2">
          {product.description}
        </p>

        <div className="flex justify-between items-center">
          <div>
            <p className="text-2xl font-bold text-gray-900">
              ${product.price.toFixed(2)}
            </p>
            <p className="text-xs text-gray-500">Qty: {product.quantity}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-gray-500">SKU</p>
            <p className="text-sm font-mono text-gray-700">{product.sku}</p>
          </div>
        </div>

        <div className="mt-3 pt-3 border-t border-gray-200">
          <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
            {product.category}
          </span>
        </div>
      </div>
    </Link>
  );
}
