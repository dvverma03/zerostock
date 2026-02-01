/**
 * Home Page - Product List
 * @spec Main page displaying all products
 */

import { Suspense } from "react";
import Navigation from "@/components/Navigation";
import ProductCard from "@/components/ProductCard";
import SearchBar from "@/components/SearchBar";
import { Product } from "@/types/product";
import Link from "next/link";
import { db } from "@/lib/database";

// Disable caching to ensure fresh data
export const dynamic = "force-dynamic";
export const revalidate = 0;

async function getProducts(
  searchQuery?: string,
  category?: string,
  minPrice?: string,
  maxPrice?: string,
): Promise<Product[]> {
  try {
    // Use advanced search if any filters are provided
    const hasFilters = searchQuery?.trim() || category || minPrice || maxPrice;

    if (hasFilters) {
      const filters: {
        q?: string;
        category?: string;
        minPrice?: number;
        maxPrice?: number;
      } = {};

      if (searchQuery?.trim()) {
        filters.q = searchQuery.trim();
      }
      if (category) {
        filters.category = category;
      }
      if (minPrice) {
        const parsed = parseFloat(minPrice);
        if (!isNaN(parsed) && parsed >= 0) {
          filters.minPrice = parsed;
        }
      }
      if (maxPrice) {
        const parsed = parseFloat(maxPrice);
        if (!isNaN(parsed) && parsed >= 0) {
          filters.maxPrice = parsed;
        }
      }

      return await db.advancedSearch(filters);
    }

    // No filters - return all products
    return await db.findAll();
  } catch (error) {
    console.error("Error fetching products:", error);
    return [];
  }
}

function ProductListSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {[1, 2, 3, 4, 5, 6].map((i) => (
        <div
          key={i}
          className="bg-white rounded-lg shadow-md p-6 border border-gray-200 animate-pulse"
        >
          <div className="h-6 bg-gray-200 rounded w-3/4 mb-4"></div>
          <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
          <div className="h-4 bg-gray-200 rounded w-5/6 mb-4"></div>
          <div className="h-8 bg-gray-200 rounded w-1/3"></div>
        </div>
      ))}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="text-center py-12">
      <svg
        className="mx-auto h-12 w-12 text-gray-400"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
        />
      </svg>
      <h3 className="mt-2 text-sm font-medium text-gray-900">No products</h3>
      <p className="mt-1 text-sm text-gray-500">
        Get started by creating a new product.
      </p>
      <div className="mt-6">
        <Link
          href="/products/new"
          className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
        >
          Add Product
        </Link>
      </div>
    </div>
  );
}

async function ProductList({
  searchQuery,
  category,
  minPrice,
  maxPrice,
}: {
  searchQuery?: string;
  category?: string;
  minPrice?: string;
  maxPrice?: string;
}) {
  const products = await getProducts(searchQuery, category, minPrice, maxPrice);

  if (products.length === 0) {
    const hasFilters = searchQuery?.trim() || category || minPrice || maxPrice;
    return (
      <div className="text-center py-12">
        <svg
          className="mx-auto h-12 w-12 text-gray-400"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
        <h3 className="mt-2 text-sm font-medium text-gray-900">
          {hasFilters ? "No products found" : "No products"}
        </h3>
        <p className="mt-1 text-sm text-gray-500">
          {hasFilters
            ? "Try adjusting your search filters or clear them to see all products."
            : "Get started by creating a new product."}
        </p>
        {hasFilters && (
          <div className="mt-6">
            <Link
              href="/"
              className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
            >
              Clear Filters
            </Link>
          </div>
        )}
        {!hasFilters && (
          <div className="mt-6">
            <Link
              href="/products/new"
              className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
            >
              Add Product
            </Link>
          </div>
        )}
      </div>
    );
  }

  return (
    <div>
      <div className="mb-4 text-sm text-gray-600">
        Found {products.length} product{products.length !== 1 ? "s" : ""}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    category?: string;
    minPrice?: string;
    maxPrice?: string;
  }>;
}) {
  const params = await searchParams;
  const searchQuery = params?.q;
  const category = params?.category;
  const minPrice = params?.minPrice;
  const maxPrice = params?.maxPrice;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Product Inventory
              </h1>
              <p className="mt-2 text-sm text-gray-600">
                Manage your stock and inventory
              </p>
            </div>
          </div>
          <Suspense
            fallback={
              <div className="h-12 bg-gray-200 rounded animate-pulse" />
            }
          >
            <SearchBar
              initialQuery={searchQuery}
              initialCategory={category}
              initialMinPrice={minPrice}
              initialMaxPrice={maxPrice}
            />
          </Suspense>
        </div>

        <Suspense
          fallback={<ProductListSkeleton />}
          key={`${searchQuery}-${category}-${minPrice}-${maxPrice}`}
        >
          <ProductList
            searchQuery={searchQuery}
            category={category}
            minPrice={minPrice}
            maxPrice={maxPrice}
          />
        </Suspense>
      </main>
    </div>
  );
}
