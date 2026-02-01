/**
 * Categories API Route
 * @spec Get all available product categories
 */

import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/database';

/**
 * GET /api/categories
 * Get all unique product categories
 */
export async function GET(request: NextRequest) {
  const correlationId = crypto.randomUUID();

  try {
    const categories = await db.getCategories();

    return NextResponse.json(
      {
        success: true,
        data: categories,
      },
      {
        status: 200,
        headers: {
          'X-Request-ID': correlationId,
        },
      }
    );
  } catch (error) {
    console.error('Error fetching categories:', error);

    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to fetch categories',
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
