/**
 * Product domain model
 * @spec Internal domain model for stock management system
 */

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  quantity: number;
  category: string;
  sku: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProductInput {
  name: string;
  description: string;
  price: number;
  quantity: number;
  category: string;
  sku: string;
}

export interface UpdateProductInput {
  name?: string;
  description?: string;
  price?: number;
  quantity?: number;
  category?: string;
  sku?: string;
}

export interface ProductResponse {
  success: boolean;
  data?: Product;
  error?: {
    code: string;
    message: string;
    details?: Record<string, unknown>;
  };
}

export interface ProductsResponse {
  success: boolean;
  data?: Product[];
  error?: {
    code: string;
    message: string;
  };
}
