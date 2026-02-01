/**
 * New Product Page
 * @spec Page for creating a new product
 */

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Navigation from "@/components/Navigation";
import ProductForm from "@/components/ProductForm";
import { CreateProductInput } from "@/types/product";

export default function NewProductPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (data: CreateProductInput) => {
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      const result = await res.json();

      if (!result.success) {
        throw new Error(result.error?.message || "Failed to create product");
      }

      // Force a hard navigation to ensure fresh data
      window.location.href = "/";
    } catch (error) {
      setIsSubmitting(false);
      throw error;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Add New Product</h1>
          <p className="mt-2 text-sm text-gray-600">
            Create a new product in your inventory
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
          <ProductForm onSubmit={handleSubmit} />
        </div>
      </main>
    </div>
  );
}
