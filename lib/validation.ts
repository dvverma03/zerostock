/**
 * Validation schemas for product operations
 * @spec Input validation at API boundaries
 */

import { CreateProductInput, UpdateProductInput } from '@/types/product';

export class ValidationError extends Error {
  constructor(
    message: string,
    public readonly field: string,
    public readonly code: string = 'VALIDATION_ERROR'
  ) {
    super(message);
    this.name = 'ValidationError';
  }
}

export function validateCreateProduct(input: unknown): CreateProductInput {
  if (!input || typeof input !== 'object') {
    throw new ValidationError('Invalid input', 'root');
  }

  const data = input as Record<string, unknown>;

  // Name validation
  if (!data.name || typeof data.name !== 'string' || data.name.trim().length === 0) {
    throw new ValidationError('Name is required', 'name');
  }
  if (data.name.length > 100) {
    throw new ValidationError('Name must be 100 characters or less', 'name');
  }

  // Description validation
  if (!data.description || typeof data.description !== 'string' || data.description.trim().length === 0) {
    throw new ValidationError('Description is required', 'description');
  }
  if (data.description.length > 500) {
    throw new ValidationError('Description must be 500 characters or less', 'description');
  }

  // Price validation
  if (typeof data.price !== 'number' || isNaN(data.price)) {
    throw new ValidationError('Price must be a number', 'price');
  }
  if (data.price < 0) {
    throw new ValidationError('Price must be non-negative', 'price');
  }
  if (data.price > 1000000) {
    throw new ValidationError('Price must be less than 1,000,000', 'price');
  }

  // Quantity validation
  if (typeof data.quantity !== 'number' || isNaN(data.quantity)) {
    throw new ValidationError('Quantity must be a number', 'quantity');
  }
  if (!Number.isInteger(data.quantity)) {
    throw new ValidationError('Quantity must be an integer', 'quantity');
  }
  if (data.quantity < 0) {
    throw new ValidationError('Quantity must be non-negative', 'quantity');
  }

  // Category validation
  if (!data.category || typeof data.category !== 'string' || data.category.trim().length === 0) {
    throw new ValidationError('Category is required', 'category');
  }
  if (data.category.length > 50) {
    throw new ValidationError('Category must be 50 characters or less', 'category');
  }

  // SKU validation
  if (!data.sku || typeof data.sku !== 'string' || data.sku.trim().length === 0) {
    throw new ValidationError('SKU is required', 'sku');
  }
  if (data.sku.length > 50) {
    throw new ValidationError('SKU must be 50 characters or less', 'sku');
  }
  if (!/^[A-Z0-9-_]+$/i.test(data.sku)) {
    throw new ValidationError('SKU must contain only alphanumeric characters, hyphens, and underscores', 'sku');
  }

  return {
    name: data.name.trim(),
    description: data.description.trim(),
    price: Number(data.price),
    quantity: Number(data.quantity),
    category: data.category.trim(),
    sku: data.sku.trim().toUpperCase(),
  };
}

export function validateUpdateProduct(input: unknown): UpdateProductInput {
  if (!input || typeof input !== 'object') {
    throw new ValidationError('Invalid input', 'root');
  }

  const data = input as Record<string, unknown>;
  const result: UpdateProductInput = {};

  if (data.name !== undefined) {
    if (typeof data.name !== 'string' || data.name.trim().length === 0) {
      throw new ValidationError('Name cannot be empty', 'name');
    }
    if (data.name.length > 100) {
      throw new ValidationError('Name must be 100 characters or less', 'name');
    }
    result.name = data.name.trim();
  }

  if (data.description !== undefined) {
    if (typeof data.description !== 'string' || data.description.trim().length === 0) {
      throw new ValidationError('Description cannot be empty', 'description');
    }
    if (data.description.length > 500) {
      throw new ValidationError('Description must be 500 characters or less', 'description');
    }
    result.description = data.description.trim();
  }

  if (data.price !== undefined) {
    if (typeof data.price !== 'number' || isNaN(data.price)) {
      throw new ValidationError('Price must be a number', 'price');
    }
    if (data.price < 0) {
      throw new ValidationError('Price must be non-negative', 'price');
    }
    if (data.price > 1000000) {
      throw new ValidationError('Price must be less than 1,000,000', 'price');
    }
    result.price = data.price;
  }

  if (data.quantity !== undefined) {
    if (typeof data.quantity !== 'number' || isNaN(data.quantity)) {
      throw new ValidationError('Quantity must be a number', 'quantity');
    }
    if (!Number.isInteger(data.quantity)) {
      throw new ValidationError('Quantity must be an integer', 'quantity');
    }
    if (data.quantity < 0) {
      throw new ValidationError('Quantity must be non-negative', 'quantity');
    }
    result.quantity = data.quantity;
  }

  if (data.category !== undefined) {
    if (typeof data.category !== 'string' || data.category.trim().length === 0) {
      throw new ValidationError('Category cannot be empty', 'category');
    }
    if (data.category.length > 50) {
      throw new ValidationError('Category must be 50 characters or less', 'category');
    }
    result.category = data.category.trim();
  }

  if (data.sku !== undefined) {
    if (typeof data.sku !== 'string' || data.sku.trim().length === 0) {
      throw new ValidationError('SKU cannot be empty', 'sku');
    }
    if (data.sku.length > 50) {
      throw new ValidationError('SKU must be 50 characters or less', 'sku');
    }
    if (!/^[A-Z0-9-_]+$/i.test(data.sku)) {
      throw new ValidationError('SKU must contain only alphanumeric characters, hyphens, and underscores', 'sku');
    }
    result.sku = data.sku.trim().toUpperCase();
  }

  return result;
}
