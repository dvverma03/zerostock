# ZeroStock - Inventory Management System

A full-stack Next.js application for managing product inventory and stock levels.

## Features

- ✅ **Complete CRUD Operations**: Create, Read, Update, and Delete products
- ✅ **Advanced Search**: Multi-filter search with name, category, and price range
- ✅ **Product Management**: Track products with name, description, price, quantity, category, and SKU
- ✅ **Stock Status Indicators**: Visual indicators for in-stock, low-stock, and out-of-stock items
- ✅ **Input Validation**: Comprehensive client and server-side validation
- ✅ **Error Handling**: Proper error handling with user-friendly messages
- ✅ **Responsive Design**: Works seamlessly on desktop and mobile devices
- ✅ **TypeScript**: Fully typed for better developer experience
- ✅ **Modern UI**: Clean, professional interface built with Tailwind CSS

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **State Management**: React Server Components + Client Components
- **Data Storage**: In-memory (easily replaceable with database)

## Getting Started

### Development Mode (Recommended for Local Development)

Run the development server with hot reload:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

### Production Mode (For Testing Production Builds)

To test a production build locally:

```bash
npm run build    # Builds the app for production
npm start        # Starts the production server
```

**Note**: `npm start` requires a production build. Always run `npm run build` first.

### Quick Reference

| Command         | Purpose                 | When to Use                |
| --------------- | ----------------------- | -------------------------- |
| `npm run dev`   | Development server      | ✅ Daily development       |
| `npm run build` | Create production build | Before deployment          |
| `npm start`     | Production server       | Testing production locally |

## Project Structure

```
zerostock/
├── app/
│   ├── api/
│   │   └── products/          # API routes for products
│   ├── products/
│   │   ├── new/               # Create product page
│   │   └── [id]/              # Product detail & edit pages
│   ├── layout.tsx             # Root layout
│   ├── page.tsx               # Home page (product list)
│   └── not-found.tsx          # 404 page
├── components/
│   ├── Navigation.tsx         # Navigation bar
│   ├── ProductCard.tsx        # Product card component
│   ├── ProductForm.tsx         # Product form (create)
│   ├── EditProductForm.tsx    # Product form (edit)
│   └── ProductActions.tsx     # Edit/Delete actions
├── lib/
│   ├── database.ts            # Database layer
│   └── validation.ts          # Validation schemas
├── types/
│   └── product.ts             # TypeScript types
└── README.md
```

## API Endpoints

### GET `/api/products`

List all products with optional search query.

**Query Parameters:**

- `q` (optional): Search query for filtering products

**Response:**

```json
{
  "success": true,
  "data": [
    {
      "id": "prod_123",
      "name": "Product Name",
      "description": "Product description",
      "price": 99.99,
      "quantity": 50,
      "category": "Electronics",
      "sku": "PROD-001",
      "createdAt": "2026-01-10T10:00:00Z",
      "updatedAt": "2026-01-10T10:00:00Z"
    }
  ]
}
```

### GET `/api/products/[id]`

Get a single product by ID.

### POST `/api/products`

Create a new product.

**Request Body:**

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

### PUT `/api/products/[id]`

Update an existing product.

### DELETE `/api/products/[id]`

Delete a product.

## Features in Detail

### Product Management

- **Create Products**: Add new products with all required fields
- **View Products**: Browse all products in a responsive grid layout
- **Edit Products**: Update product information
- **Delete Products**: Remove products with confirmation
- **Product Details**: View detailed information about each product

### Stock Management

- **Quantity Tracking**: Monitor stock levels for each product
- **Status Indicators**:
  - 🟢 In Stock (quantity ≥ 10)
  - 🟡 Low Stock (quantity < 10)
  - 🔴 Out of Stock (quantity = 0)

### Validation

- **Name**: Required, max 100 characters
- **Description**: Required, max 500 characters
- **Price**: Required, non-negative, max $1,000,000
- **Quantity**: Required, non-negative integer
- **Category**: Required, max 50 characters
- **SKU**: Required, unique, alphanumeric with hyphens/underscores

## Sample Data

The application comes pre-loaded with sample products:

- Laptop Pro 15
- Wireless Mouse
- Mechanical Keyboard

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Search Logic Explanation

### How Search Works

The search functionality uses a **filtering pipeline** approach:

1. **Start with all products** from the database
2. **Apply filters sequentially** (AND logic - all filters must match):
   - **Name Search (`q`)**: Case-insensitive partial match against:
     - Product name
     - Product description
     - SKU
   - **Category Filter**: Case-insensitive exact match
   - **Price Range**: Numeric comparison (minPrice ≤ price ≤ maxPrice)
3. **Return filtered results**

### Search Algorithm

```typescript
// Pseudocode
function advancedSearch(filters) {
  let results = allProducts;

  if (filters.q) {
    results = filterByName(results, filters.q); // Partial match
  }

  if (filters.category) {
    results = filterByCategory(results, filters.category); // Exact match
  }

  if (filters.minPrice !== undefined) {
    results = filterByMinPrice(results, filters.minPrice);
  }

  if (filters.maxPrice !== undefined) {
    results = filterByMaxPrice(results, filters.maxPrice);
  }

  return results;
}
```

### Edge Cases Handled

1. **Empty Search Query**: Returns all products (no filter applied)
2. **Invalid Price Range**: Validates that minPrice ≤ maxPrice
3. **Invalid Price Format**: Validates numeric input and non-negative values
4. **No Matches**: Returns empty array with success status
5. **Case Sensitivity**: All text searches are case-insensitive
6. **Whitespace**: Trims whitespace from search queries

### Performance Considerations

**Current Implementation (In-Memory):**

- Time Complexity: O(n) where n = number of products
- Space Complexity: O(n) for storing products
- Suitable for: Small to medium datasets (< 10,000 products)

**For Large Datasets (Performance Improvements):**

1. **Database Indexing**:

   ```sql
   -- PostgreSQL example
   CREATE INDEX idx_product_name ON products USING gin(to_tsvector('english', name));
   CREATE INDEX idx_product_category ON products(category);
   CREATE INDEX idx_product_price ON products(price);
   ```

   - Full-text search index on name/description
   - B-tree index on category and price
   - Reduces search time from O(n) to O(log n) for indexed fields

2. **Pagination**:

   ```typescript
   GET /api/search?q=laptop&page=1&limit=20
   ```

   - Limit results per page (e.g., 20-50 items)
   - Use cursor-based pagination for better performance
   - Reduces memory usage and improves response time

3. **Caching**:

   ```typescript
   // Cache popular searches
   const cacheKey = `search:${JSON.stringify(filters)}`;
   const cached = await redis.get(cacheKey);
   if (cached) return cached;
   ```

   - Cache frequent searches (e.g., "Electronics" category)
   - TTL: 5-15 minutes
   - Reduces database load

4. **Query Optimization**:

   ```sql
   -- Use database query planner
   SELECT * FROM products
   WHERE name ILIKE '%laptop%'
     AND category = 'Electronics'
     AND price BETWEEN 100 AND 2000
   ORDER BY price ASC
   LIMIT 20;
   ```

   - Let database handle filtering (more efficient)
   - Use database-specific optimizations (e.g., PostgreSQL GIN indexes)

5. **Debouncing** (Frontend):
   ```typescript
   // Wait 300ms after user stops typing
   const debouncedSearch = debounce(handleSearch, 300);
   ```

   - Reduces API calls during typing
   - Improves user experience

**Recommended Architecture for Scale:**

- **< 1,000 products**: Current in-memory approach is fine
- **1,000 - 100,000 products**: Add database with indexes + pagination
- **> 100,000 products**: Add Elasticsearch/OpenSearch for full-text search + caching layer

## Future Enhancements

- [x] Advanced search and filtering ✅ **COMPLETED**
- [ ] Database integration (PostgreSQL/MongoDB)
- [ ] User authentication
- [ ] Product images
- [ ] Bulk operations
- [ ] Export/Import functionality
- [ ] Analytics dashboard
- [ ] Low stock alerts
- [ ] Product history/audit log
- [ ] Search result pagination
- [ ] Search result caching
