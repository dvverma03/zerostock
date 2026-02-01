/**
 * Database layer for product storage
 * @spec Data access abstraction - can be swapped for real DB
 */

import { Product, CreateProductInput, UpdateProductInput } from '@/types/product';

// In-memory storage (replace with real database in production)
class ProductDatabase {
  private products: Map<string, Product> = new Map();
  private skuIndex: Map<string, string> = new Map(); // SKU -> Product ID mapping

  /**
   * Generate a unique ID
   */
  private generateId(): string {
    return `prod_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Get all products
   */
  async findAll(): Promise<Product[]> {
    return Array.from(this.products.values());
  }

  /**
   * Find product by ID
   */
  async findById(id: string): Promise<Product | null> {
    return this.products.get(id) || null;
  }

  /**
   * Find product by SKU
   */
  async findBySku(sku: string): Promise<Product | null> {
    const productId = this.skuIndex.get(sku.toUpperCase());
    if (!productId) return null;
    return this.products.get(productId) || null;
  }

  /**
   * Create a new product
   */
  async create(input: CreateProductInput): Promise<Product> {
    // Check for duplicate SKU
    const existing = await this.findBySku(input.sku);
    if (existing) {
      throw new Error(`Product with SKU ${input.sku} already exists`);
    }

    const now = new Date().toISOString();
    const product: Product = {
      id: this.generateId(),
      ...input,
      createdAt: now,
      updatedAt: now,
    };

    this.products.set(product.id, product);
    this.skuIndex.set(product.sku, product.id);

    return product;
  }

  /**
   * Update an existing product
   */
  async update(id: string, input: UpdateProductInput): Promise<Product> {
    const existing = await this.findById(id);
    if (!existing) {
      throw new Error(`Product with ID ${id} not found`);
    }

    // Check for SKU conflict if SKU is being updated
    if (input.sku && input.sku !== existing.sku) {
      const skuExists = await this.findBySku(input.sku);
      if (skuExists) {
        throw new Error(`Product with SKU ${input.sku} already exists`);
      }
      // Remove old SKU index
      this.skuIndex.delete(existing.sku);
      // Add new SKU index
      this.skuIndex.set(input.sku, id);
    }

    const updated: Product = {
      ...existing,
      ...input,
      updatedAt: new Date().toISOString(),
    };

    this.products.set(id, updated);
    return updated;
  }

  /**
   * Delete a product
   */
  async delete(id: string): Promise<void> {
    const product = await this.findById(id);
    if (!product) {
      throw new Error(`Product with ID ${id} not found`);
    }

    this.products.delete(id);
    this.skuIndex.delete(product.sku);
  }

  /**
   * Search products by name or category
   */
  async search(query: string): Promise<Product[]> {
    const lowerQuery = query.toLowerCase();
    return Array.from(this.products.values()).filter(
      (product) =>
        product.name.toLowerCase().includes(lowerQuery) ||
        product.category.toLowerCase().includes(lowerQuery) ||
        product.sku.toLowerCase().includes(lowerQuery)
    );
  }

  /**
   * Advanced search with multiple filters
   */
  async advancedSearch(filters: {
    q?: string;
    category?: string;
    minPrice?: number;
    maxPrice?: number;
  }): Promise<Product[]> {
    let results = Array.from(this.products.values());

    // Filter by product name (case-insensitive partial match)
    if (filters.q && filters.q.trim()) {
      const lowerQuery = filters.q.toLowerCase().trim();
      results = results.filter(
        (product) =>
          product.name.toLowerCase().includes(lowerQuery) ||
          product.description.toLowerCase().includes(lowerQuery) ||
          product.sku.toLowerCase().includes(lowerQuery)
      );
    }

    // Filter by category (case-insensitive exact match)
    if (filters.category && filters.category.trim()) {
      const lowerCategory = filters.category.toLowerCase().trim();
      results = results.filter(
        (product) => product.category.toLowerCase() === lowerCategory
      );
    }

    // Filter by minimum price
    if (filters.minPrice !== undefined && filters.minPrice !== null) {
      results = results.filter((product) => product.price >= filters.minPrice!);
    }

    // Filter by maximum price
    if (filters.maxPrice !== undefined && filters.maxPrice !== null) {
      results = results.filter((product) => product.price <= filters.maxPrice!);
    }

    return results;
  }

  /**
   * Get all unique categories
   */
  async getCategories(): Promise<string[]> {
    const categories = new Set<string>();
    this.products.forEach((product) => {
      categories.add(product.category);
    });
    return Array.from(categories).sort();
  }

  /**
   * Seed products (internal method for initialization)
   */
  seedProducts(products: CreateProductInput[]): void {
    products.forEach((productData) => {
      // Check if product with this SKU already exists
      const existing = this.skuIndex.get(productData.sku.toUpperCase());
      if (!existing) {
        const now = new Date().toISOString();
        const product: Product = {
          id: this.generateId(),
          ...productData,
          createdAt: now,
          updatedAt: now,
        };
        this.products.set(product.id, product);
        this.skuIndex.set(product.sku, product.id);
      }
    });
  }
}

// Singleton instance - use global to persist across serverless function invocations
declare global {
  // eslint-disable-next-line no-var
  var __dbInstance: ProductDatabase | undefined;
}

// Seed products data (run synchronously on module load)
const seedProducts = [
  {
    name: 'Laptop Pro 15',
    description: 'High-performance laptop with 16GB RAM and 512GB SSD',
    price: 1299.99,
    quantity: 25,
    category: 'Electronics',
    sku: 'LAPTOP-PRO-15',
  },
  {
    name: 'Wireless Mouse',
    description: 'Ergonomic wireless mouse with 2-year battery life',
    price: 29.99,
    quantity: 150,
    category: 'Accessories',
    sku: 'MOUSE-WL-001',
  },
  {
    name: 'Mechanical Keyboard',
    description: 'RGB backlit mechanical keyboard with Cherry MX switches',
    price: 149.99,
    quantity: 75,
    category: 'Accessories',
    sku: 'KB-MECH-RGB',
  },
];

function getDatabase(): ProductDatabase {
  // In serverless environments, use global to persist across function invocations
  if (typeof window === 'undefined') {
    if (!global.__dbInstance) {
      global.__dbInstance = new ProductDatabase();
      // Seed products using the class method
      global.__dbInstance.seedProducts(seedProducts);
    }
    return global.__dbInstance;
  }
  
  // Fallback for non-serverless environments (shouldn't happen in Next.js)
  const instance = new ProductDatabase();
  instance.seedProducts(seedProducts);
  return instance;
}

export const db = getDatabase();
