/**
 * Search API Route
 * @spec Search-focused assignment: GET /api/search with filters
 * Supports query params: q, category, minPrice, maxPrice
 */

import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/database';
import { ProductsResponse } from '@/types/product';

/**
 * GET /api/search
 * Search products with multiple filters
 * 
 * Query Parameters:
 * - q: Product name (partial match, case-insensitive)
 * - category: Category filter (exact match, case-insensitive)
 * - minPrice: Minimum price filter
 * - maxPrice: Maximum price filter
 * 
 * Rules:
 * - Case-insensitive search
 * - Multiple filters can be combined
 * - If no filters → return all results
 */
export async function GET(request: NextRequest) {
  const correlationId = crypto.randomUUID();

  try {
    const searchParams = request.nextUrl.searchParams;

    // Extract query parameters
    const q = searchParams.get('q') || undefined;
    const category = searchParams.get('category') || undefined;
    const minPriceParam = searchParams.get('minPrice');
    const maxPriceParam = searchParams.get('maxPrice');

    // Validate and parse price filters
    let minPrice: number | undefined;
    let maxPrice: number | undefined;

    if (minPriceParam) {
      const parsed = parseFloat(minPriceParam);
      if (isNaN(parsed) || parsed < 0) {
        const response: ProductsResponse = {
          success: false,
          error: {
            code: 'INVALID_INPUT',
            message: 'minPrice must be a valid non-negative number',
          },
        };
        return NextResponse.json(response, {
          status: 400,
          headers: { 'X-Request-ID': correlationId },
        });
      }
      minPrice = parsed;
    }

    if (maxPriceParam) {
      const parsed = parseFloat(maxPriceParam);
      if (isNaN(parsed) || parsed < 0) {
        const response: ProductsResponse = {
          success: false,
          error: {
            code: 'INVALID_INPUT',
            message: 'maxPrice must be a valid non-negative number',
          },
        };
        return NextResponse.json(response, {
          status: 400,
          headers: { 'X-Request-ID': correlationId },
        });
      }
      maxPrice = parsed;
    }

    // Validate price range
    if (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice) {
      const response: ProductsResponse = {
        success: false,
        error: {
          code: 'INVALID_INPUT',
          message: 'minPrice cannot be greater than maxPrice',
        },
      };
      return NextResponse.json(response, {
        status: 400,
        headers: { 'X-Request-ID': correlationId },
      });
    }

    // Perform search
    const filters = {
      q,
      category,
      minPrice,
      maxPrice,
    };

    const products = await db.advancedSearch(filters);

    const response: ProductsResponse = {
      success: true,
      data: products,
    };

    return NextResponse.json(response, {
      status: 200,
      headers: {
        'X-Request-ID': correlationId,
        'X-Results-Count': products.length.toString(),
      },
    });
  } catch (error) {
    console.error('Error performing search:', error);

    const response: ProductsResponse = {
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to perform search',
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
