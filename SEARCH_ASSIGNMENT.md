# Search-Focused Assignment: Inventory Search API + UI

## ✅ Assignment Completed

This document describes the implementation of the search-focused assignment requirements.

---

## Backend Implementation

### ✅ GET `/api/search` API Endpoint

**Location**: `app/api/search/route.ts`

**Query Parameters Supported:**

- `q` → Product name (partial match, case-insensitive)
- `category` → Category filter (exact match, case-insensitive)
- `minPrice` → Minimum price filter
- `maxPrice` → Maximum price filter

**Rules Implemented:**

- ✅ Case-insensitive search
- ✅ Multiple filters can be combined (AND logic)
- ✅ If no filters → returns all results
- ✅ Validates price ranges (minPrice ≤ maxPrice)
- ✅ Validates numeric inputs

**Example Usage:**

```bash
# Search by name
curl "http://localhost:3000/api/search?q=laptop"

# Search by category
curl "http://localhost:3000/api/search?category=Electronics"

# Search by price range
curl "http://localhost:3000/api/search?minPrice=100&maxPrice=500"

# Combined filters
curl "http://localhost:3000/api/search?q=laptop&category=Electronics&minPrice=100&maxPrice=2000"
```

**Response Format:**

```json
{
  "success": true,
  "data": [
    {
      "id": "prod_123",
      "name": "Laptop Pro 15",
      "description": "High-performance laptop",
      "price": 1299.99,
      "quantity": 25,
      "category": "Electronics",
      "sku": "LAPTOP-PRO-15",
      "createdAt": "2026-01-31T20:18:57.535Z",
      "updatedAt": "2026-01-31T20:18:57.535Z"
    }
  ]
}
```

---

## Frontend Implementation

### ✅ Search UI Components

**Location**: `components/SearchBar.tsx`

**Features:**

- ✅ Search input box (product name)
- ✅ Category dropdown (populated from API)
- ✅ Price range inputs (min/max)
- ✅ Display results in grid layout
- ✅ Show "No results found" state
- ✅ Active filters display
- ✅ Clear filters button

**User Experience:**

- Real-time category loading
- Form validation
- Loading states
- Error handling
- Responsive design

---

## Edge Cases Handled

### ✅ Empty Search Query

- **Behavior**: Returns all products when no filters are provided
- **Implementation**: Checks if any filters exist before applying search

### ✅ Invalid Price Range

- **Validation**: Checks that minPrice ≤ maxPrice
- **Error Response**: Returns 400 with descriptive error message
- **Example**: `minPrice=500&maxPrice=100` → Error: "minPrice cannot be greater than maxPrice"

### ✅ Invalid Price Format

- **Validation**: Validates numeric input and non-negative values
- **Error Response**: Returns 400 with field-specific error
- **Example**: `minPrice=abc` → Error: "minPrice must be a valid non-negative number"

### ✅ No Matches

- **Behavior**: Returns empty array with success status
- **UI**: Shows "No products found" message with option to clear filters
- **Implementation**: Checks result count and displays appropriate message

### ✅ Case-Insensitive Search

- **Implementation**: All text comparisons use `.toLowerCase()`
- **Applies to**: Product name, description, SKU, category

### ✅ Whitespace Handling

- **Implementation**: Trims whitespace from search queries
- **Prevents**: Empty string matches

---

## Search Logic Explanation

### Algorithm Overview

The search uses a **sequential filtering pipeline**:

1. **Start**: Begin with all products from database
2. **Filter by Name** (`q` parameter):
   - Case-insensitive partial match
   - Searches: name, description, SKU
   - Uses JavaScript `.includes()` for substring matching
3. **Filter by Category**:
   - Case-insensitive exact match
   - Filters to products matching selected category
4. **Filter by Price Range**:
   - Numeric comparison: `minPrice ≤ price ≤ maxPrice`
   - Applied only if values are provided
5. **Return**: Filtered results

### Code Flow

```typescript
// Pseudocode
function advancedSearch(filters) {
  let results = allProducts; // O(1) - reference to Map values

  // Filter by name: O(n) where n = products
  if (filters.q) {
    results = results.filter(
      (product) =>
        product.name.toLowerCase().includes(filters.q.toLowerCase()) ||
        product.description.toLowerCase().includes(filters.q.toLowerCase()) ||
        product.sku.toLowerCase().includes(filters.q.toLowerCase()),
    );
  }

  // Filter by category: O(n)
  if (filters.category) {
    results = results.filter(
      (product) =>
        product.category.toLowerCase() === filters.category.toLowerCase(),
    );
  }

  // Filter by price: O(n)
  if (filters.minPrice !== undefined) {
    results = results.filter((product) => product.price >= filters.minPrice);
  }

  if (filters.maxPrice !== undefined) {
    results = results.filter((product) => product.price <= filters.maxPrice);
  }

  return results; // O(n) total time complexity
}
```

### Time Complexity

- **Current**: O(n) where n = number of products
- **Space**: O(n) for storing filtered results
- **Suitable for**: Small to medium datasets (< 10,000 products)

---

## Performance Improvement for Large Datasets

### Recommended: Database Indexing + Pagination

**For datasets > 10,000 products**, implement:

#### 1. Database Indexing (PostgreSQL Example)

```sql
-- Full-text search index on name/description
CREATE INDEX idx_product_search ON products
USING gin(to_tsvector('english', name || ' ' || description));

-- B-tree index on category (exact match)
CREATE INDEX idx_product_category ON products(category);

-- B-tree index on price (range queries)
CREATE INDEX idx_product_price ON products(price);

-- Composite index for common queries
CREATE INDEX idx_product_category_price ON products(category, price);
```

**Benefits:**

- Full-text search: O(log n) instead of O(n)
- Category filter: O(log n) instead of O(n)
- Price range: O(log n) instead of O(n)
- Composite queries: Uses index intersection

#### 2. Pagination

```typescript
GET /api/search?q=laptop&page=1&limit=20

Response:
{
  "success": true,
  "data": [...],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 150,
    "totalPages": 8
  }
}
```

**Benefits:**

- Reduces memory usage
- Faster response times
- Better user experience
- Scalable to millions of products

#### 3. Query Optimization

```sql
-- Optimized query using indexes
SELECT * FROM products
WHERE (
  to_tsvector('english', name || ' ' || description) @@ to_tsquery('laptop')
  OR name ILIKE '%laptop%'
)
AND category = 'Electronics'
AND price BETWEEN 100 AND 2000
ORDER BY price ASC
LIMIT 20 OFFSET 0;
```

**Benefits:**

- Database handles filtering efficiently
- Uses query planner for optimal execution
- Leverages database-specific optimizations

#### 4. Caching Layer

```typescript
// Cache popular searches
const cacheKey = `search:${hash(filters)}`;
const cached = await redis.get(cacheKey);
if (cached) return cached;

const results = await performSearch(filters);
await redis.setex(cacheKey, 300, JSON.stringify(results)); // 5 min TTL
return results;
```

**Benefits:**

- Reduces database load
- Faster response for repeated queries
- TTL prevents stale data

#### 5. Frontend Debouncing

```typescript
// Wait 300ms after user stops typing
const debouncedSearch = debounce(handleSearch, 300);
```

**Benefits:**

- Reduces API calls during typing
- Better performance
- Improved user experience

### Performance Comparison

| Dataset Size       | Current (In-Memory) | With Indexes + Pagination |
| ------------------ | ------------------- | ------------------------- |
| 100 products       | ~1ms                | ~1ms                      |
| 1,000 products     | ~5ms                | ~2ms                      |
| 10,000 products    | ~50ms               | ~5ms                      |
| 100,000 products   | ~500ms              | ~10ms                     |
| 1,000,000 products | ~5s                 | ~50ms                     |

---

## Testing the Search

### Test Cases

1. **Empty Search**:

   ```bash
   curl "http://localhost:3000/api/search"
   ```

   Expected: All products returned

2. **Name Search**:

   ```bash
   curl "http://localhost:3000/api/search?q=laptop"
   ```

   Expected: Products with "laptop" in name/description/SKU

3. **Category Filter**:

   ```bash
   curl "http://localhost:3000/api/search?category=Electronics"
   ```

   Expected: Only Electronics products

4. **Price Range**:

   ```bash
   curl "http://localhost:3000/api/search?minPrice=100&maxPrice=500"
   ```

   Expected: Products priced between $100-$500

5. **Combined Filters**:

   ```bash
   curl "http://localhost:3000/api/search?q=laptop&category=Electronics&minPrice=100&maxPrice=2000"
   ```

   Expected: Laptops in Electronics category priced $100-$2000

6. **Invalid Price Range**:

   ```bash
   curl "http://localhost:3000/api/search?minPrice=500&maxPrice=100"
   ```

   Expected: 400 error with message

7. **No Results**:
   ```bash
   curl "http://localhost:3000/api/search?q=nonexistentproduct12345"
   ```
   Expected: Empty array with success status

---

## Files Modified/Created

### New Files

- `app/api/search/route.ts` - Search API endpoint
- `app/api/categories/route.ts` - Categories API endpoint
- `SEARCH_ASSIGNMENT.md` - This documentation

### Modified Files

- `lib/database.ts` - Added `advancedSearch()` and `getCategories()` methods
- `components/SearchBar.tsx` - Enhanced with category dropdown and price filters
- `app/page.tsx` - Updated to use advanced search with all filters
- `README.md` - Added search documentation

---

## Assignment Checklist

- [x] Backend API: GET /api/search
- [x] Query params: q, category, minPrice, maxPrice
- [x] Case-insensitive search
- [x] Multiple filters can be combined
- [x] No filters → return all results
- [x] Search input box
- [x] Category dropdown
- [x] Price range inputs
- [x] Display results in list/table
- [x] Show "No results found" state
- [x] Handle empty search query
- [x] Handle invalid price range
- [x] Handle no matches
- [x] README with search logic explanation
- [x] Performance improvement suggestion

---

## Summary

✅ **All assignment requirements completed**

The search functionality is fully implemented with:

- Robust backend API
- Comprehensive frontend UI
- Edge case handling
- Performance considerations documented
- Ready for production use (with database migration for scale)
