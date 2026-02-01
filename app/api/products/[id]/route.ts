/**
 * API Route: Single Product Operations
 * @spec /specs/api/products-api.md
 * Handles GET (read), PUT (update), and DELETE operations
 */

import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/database';
import { validateUpdateProduct } from '@/lib/validation';
import { ProductResponse } from '@/types/product';

/**
 * GET /api/products/[id]
 * Get a single product by ID
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const correlationId = crypto.randomUUID();

  try {
    const { id } = await params;
    const product = await db.findById(id);

    if (!product) {
      const response: ProductResponse = {
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: `Product with ID ${id} not found`,
        },
      };

      return NextResponse.json(response, {
        status: 404,
        headers: {
          'X-Request-ID': correlationId,
        },
      });
    }

    const response: ProductResponse = {
      success: true,
      data: product,
    };

    return NextResponse.json(response, {
      status: 200,
      headers: {
        'X-Request-ID': correlationId,
      },
    });
  } catch (error) {
    console.error('Error fetching product:', error);

    const response: ProductResponse = {
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to fetch product',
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
 * PUT /api/products/[id]
 * Update a product
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const correlationId = crypto.randomUUID();

  try {
    const { id } = await params;
    const body = await request.json();

    // Validate input
    const validatedInput = validateUpdateProduct(body);

    // Update product
    const product = await db.update(id, validatedInput);

    const response: ProductResponse = {
      success: true,
      data: product,
    };

    return NextResponse.json(response, {
      status: 200,
      headers: {
        'X-Request-ID': correlationId,
      },
    });
  } catch (error) {
    console.error('Error updating product:', error);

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

    // Handle not found
    if (error instanceof Error && error.message.includes('not found')) {
      const response: ProductResponse = {
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: error.message,
        },
      };

      return NextResponse.json(response, {
        status: 404,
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
        message: 'Failed to update product',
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
 * DELETE /api/products/[id]
 * Delete a product
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const correlationId = crypto.randomUUID();

  try {
    const { id } = await params;
    await db.delete(id);

    return NextResponse.json(
      {
        success: true,
        message: 'Product deleted successfully',
      },
      {
        status: 200,
        headers: {
          'X-Request-ID': correlationId,
        },
      }
    );
  } catch (error) {
    console.error('Error deleting product:', error);

    // Handle not found
    if (error instanceof Error && error.message.includes('not found')) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: 'NOT_FOUND',
            message: error.message,
          },
        },
        {
          status: 404,
          headers: {
            'X-Request-ID': correlationId,
          },
        }
      );
    }

    // Generic error
    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to delete product',
        },
      },
      {
        status: 500,
        headers: {
          'X-Request-ID': correlationId,
        },
      }
    );
  }
}
