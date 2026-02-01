# Troubleshooting Guide

## Common Issues and Solutions

### 1. Duplicate SKU Error

**Error Message:**

```json
{
  "success": false,
  "error": {
    "code": "DUPLICATE_SKU",
    "message": "Product with SKU AWB576786767823 already exists"
  }
}
```

**Cause:** You're trying to create a product with a SKU that already exists in the database.

**Solution:**

- Use a different SKU (Stock Keeping Unit) - each product must have a unique SKU
- Or update the existing product instead of creating a new one
- Check existing products: `GET /api/products`

**Example:**

```bash
# Check existing products
curl http://localhost:3000/api/products

# Use a unique SKU
curl -X POST http://localhost:3000/api/products \
  -H "Content-Type: application/json" \
  -d '{"name":"Testing","description":"This is testing product","price":100,"quantity":10,"category":"Electronic","sku":"TEST-UNIQUE-001"}'
```

---

### 2. 404 Not Found When Clicking Products

**Issue:** Clicking on a product card shows a 404 page.

**Possible Causes:**

1. Product was deleted
2. Server was restarted (in-memory database resets)
3. Product ID mismatch

**Solution:**

- The database is in-memory, so restarting the server clears all data
- Products created via API are stored in memory only
- To persist data, you'll need to integrate a real database (PostgreSQL, MongoDB, etc.)

**Workaround:**

- Keep the dev server running
- Or use a real database for persistence

---

### 3. Products Not Showing on Home Page

**Issue:** Home page shows "No products" even after creating products.

**Possible Causes:**

1. Server was restarted (database cleared)
2. API request failed
3. Database initialization issue

**Solution:**

1. Check if the dev server is running: `npm run dev`
2. Verify products exist: `curl http://localhost:3000/api/products`
3. Check browser console for errors
4. Restart the dev server if needed

---

### 4. Validation Errors

**Common Validation Errors:**

| Error                                   | Field       | Solution                                        |
| --------------------------------------- | ----------- | ----------------------------------------------- |
| "Name is required"                      | name        | Provide a non-empty name                        |
| "Description is required"               | description | Provide a non-empty description                 |
| "Price must be a number"                | price       | Use a number, not a string                      |
| "Price must be non-negative"            | price       | Use 0 or positive number                        |
| "Quantity must be an integer"           | quantity    | Use whole numbers only                          |
| "SKU must contain only alphanumeric..." | sku         | Use only letters, numbers, hyphens, underscores |

**Example Valid Request:**

```json
{
  "name": "Product Name",
  "description": "Product description",
  "price": 99.99,
  "quantity": 50,
  "category": "Electronics",
  "sku": "PROD-001"
}
```

---

### 5. Server Component Fetch Issues

**Issue:** Server components trying to fetch from `http://localhost:3000` fail.

**Solution:** ✅ **FIXED** - Server components now use direct database access instead of HTTP fetch.

The code has been updated to use:

```typescript
const { db } = await import("@/lib/database");
const product = await db.findById(id);
```

Instead of:

```typescript
const res = await fetch("http://localhost:3000/api/products/...");
```

---

### 6. Database Resets on Server Restart

**Issue:** All products disappear when you restart the dev server.

**Cause:** The application uses an in-memory database that doesn't persist data.

**Solutions:**

**Option 1: Keep Server Running**

- Don't restart the dev server
- Products will persist while server is running

**Option 2: Use a Real Database**
Replace `lib/database.ts` with a real database:

```typescript
// Example: PostgreSQL with Prisma
import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

export const db = {
  async findAll() {
    return prisma.product.findMany();
  },
  async findById(id: string) {
    return prisma.product.findUnique({ where: { id } });
  },
  // ... other methods
};
```

**Option 3: Use File-Based Storage**
Store data in a JSON file (for development only):

```typescript
import fs from "fs";
import path from "path";

const DATA_FILE = path.join(process.cwd(), "data", "products.json");

export const db = {
  async findAll() {
    const data = JSON.parse(fs.readFileSync(DATA_FILE, "utf-8"));
    return data.products || [];
  },
  // ... other methods with file I/O
};
```

---

## Testing the API

### Create a Product

```bash
curl -X POST http://localhost:3000/api/products \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Product",
    "description": "This is a test",
    "price": 99.99,
    "quantity": 50,
    "category": "Electronics",
    "sku": "TEST-001"
  }'
```

### List All Products

```bash
curl http://localhost:3000/api/products
```

### Get Single Product

```bash
curl http://localhost:3000/api/products/PRODUCT_ID
```

### Update Product

```bash
curl -X PUT http://localhost:3000/api/products/PRODUCT_ID \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Updated Name",
    "price": 149.99
  }'
```

### Delete Product

```bash
curl -X DELETE http://localhost:3000/api/products/PRODUCT_ID
```

---

## Debugging Tips

1. **Check Server Logs**
   - Look at terminal where `npm run dev` is running
   - Check for error messages

2. **Check Browser Console**
   - Open DevTools (F12)
   - Look for JavaScript errors
   - Check Network tab for failed requests

3. **Verify API Endpoints**
   - Test API directly with curl or Postman
   - Check response status codes
   - Verify response format

4. **Check Database State**
   - Use `GET /api/products` to see all products
   - Verify product IDs match what you're trying to access

5. **Restart Dev Server**
   - Stop server (Ctrl+C)
   - Run `npm run dev` again
   - Note: This will clear in-memory database

---

## Still Having Issues?

1. Check that Node.js version is >= 20.9.0
2. Clear `.next` folder: `rm -rf .next`
3. Reinstall dependencies: `rm -rf node_modules && npm install`
4. Check for TypeScript errors: `npm run build`
5. Review server logs for specific error messages
