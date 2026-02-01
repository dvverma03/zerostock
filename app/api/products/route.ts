/**
 * API Route: Products CRUD
 * @spec /specs/api/products-api.md
 * Handles GET (list) and POST (create) operations
 */

import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/database';
import { validateCreateProduct } from '@/lib/validation';
import { ProductsResponse, ProductResponse } from '@/types/product';

/**
 * GET /api/products
 * List all products with optional search query
 */
export async function GET(request: NextRequest) {
  const correlationId = crypto.randomUUID();
  
  try {
    const searchParams = request.nextUrl.searchParams;
    const query = searchParams.get('q');

    let products;
    if (query) {
      products = await db.search(query);
    } else {
      products = await db.findAll();
    }

    const response: ProductsResponse = {
      success: true,
      data: products,
    };

    return NextResponse.json(response, {
      status: 200,
      headers: {
        'X-Request-ID': correlationId,
      },
    });
  } catch (error) {
    console.error('Error fetching products:', error);
    
    const response: ProductsResponse = {
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to fetch products',
      },
    };

    return NextResponse.json(response, {
      status: 500,
      headers: {
        'X-Request-ID': correlationId,
      },
    });
  }
}

/**
 * POST /api/products
 * Create a new product
 */
export async function POST(request: NextRequest) {
  const correlationId = crypto.randomUUID();

  try {
    const body = await request.json();

    // Validate input
    const validatedInput = validateCreateProduct(body);

    // Create product
    const product = await db.create(validatedInput);

    const response: ProductResponse = {
      success: true,
      data: product,
    };

    return NextResponse.json(response, {
      status: 201,
      headers: {
        'X-Request-ID': correlationId,
      },
    });
  } catch (error) {
    console.error('Error creating product:', error);

    // Handle validation errors
    if (error instanceof Error && error.name === 'ValidationError') {
      const response: ProductResponse = {
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: error.message,
          details: {
            field: (error as { field?: string }).field,
          },
        },
      };

      return NextResponse.json(response, {
        status: 400,
        headers: {
          'X-Request-ID': correlationId,
        },
      });
    }

    // Handle duplicate SKU
    if (error instanceof Error && error.message.includes('already exists')) {
      const response: ProductResponse = {
        success: false,
        error: {
          code: 'DUPLICATE_SKU',
          message: error.message,
        },
      };

      return NextResponse.json(response, {
        status: 409,
        headers: {
          'X-Request-ID': correlationId,
        },
      });
    }

    // Generic error
    const response: ProductResponse = {
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to create product',
      },
    };

    return NextResponse.json(response, {
      status: 500,
      headers: {
        'X-Request-ID': correlationId,
      },
    });
  }
}
