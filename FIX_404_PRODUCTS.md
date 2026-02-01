# Fix: 404 Error When Clicking Products

## Problem

Clicking on product cards shows 404 page, even though products exist in the database.

## Root Cause

The database singleton wasn't properly persisting across Next.js serverless function invocations. Each route handler was potentially getting a fresh database instance.

## Solution Applied

### 1. Fixed Database Singleton

- Used `global.__dbInstance` to persist database across serverless function invocations
- Added `seedProducts()` method to properly initialize database
- Ensured synchronous seeding on module load

### 2. Added Caching Controls

- Added `export const dynamic = 'force-dynamic'` to product detail pages
- Added `export const revalidate = 0` to disable caching
- Ensures fresh data on every request

### 3. Improved Error Handling

- Added fallback to API route if direct DB access fails
- Better error logging for debugging

## Files Modified

- `lib/database.ts` - Fixed singleton pattern with global variable
- `app/products/[id]/page.tsx` - Added caching controls and fallback
- `app/products/[id]/edit/page.tsx` - Added caching controls

## Testing

1. Restart dev server: `npm run dev`
2. Click on any product card
3. Should now show product details instead of 404

## If Still Getting 404

1. **Check browser console** for errors
2. **Check server logs** in terminal
3. **Verify product exists**: `curl http://localhost:3000/api/products`
4. **Clear Next.js cache**: `rm -rf .next && npm run dev`
5. **Check product ID format** matches what's in the database

## Debug Commands

```bash
# List all products and their IDs
curl http://localhost:3000/api/products | jq '.data[] | {id, name}'

# Test specific product
curl http://localhost:3000/api/products/PRODUCT_ID

# Check if page route works
curl http://localhost:3000/products/PRODUCT_ID
```
