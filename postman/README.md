# Postman Collection for OTT My List API

This directory contains the Postman collection for testing the OTT My List API.

## Import Collection

1. Open Postman
2. Click **Import** button
3. Select `ott-my-list.postman_collection.json`
4. Collection will be imported with all requests

## Collection Structure

### 1. Health Check
- **GET** `/api/health` - Check service health

### 2. My List Endpoints
- **POST** `/api/my-list/items` - Add item to list
- **DELETE** `/api/my-list/items/:contentId` - Remove item from list
- **GET** `/api/my-list/items` - Get paginated list (Page 1)
- **GET** `/api/my-list/items?page=2&limit=20` - Get paginated list (Page 2)

### 3. Error Scenarios
- Add duplicate item (409 Conflict)
- Remove non-existent item (404)
- Missing authentication header (401)
- Invalid content ID (400)

## Environment Variables

The collection uses the following variables:

- `base_url`: Base URL of the API (default: `http://localhost:3000`)
- `user_id`: User ID for authentication (default: `user-1`)
- `content_id`: Content ID for testing (default: `movie-1`)

### Setting Variables

1. Click on the collection name
2. Go to **Variables** tab
3. Update values as needed:
   - `base_url`: Change if running on different host/port
   - `user_id`: Use actual user ID from seeded data
   - `content_id`: Use actual content ID from seeded data

## Getting Real IDs from Seeded Data

After running `npm run seed`, you can get real IDs:

```bash
# Connect to MongoDB
mongosh "mongodb://admin:password@localhost:27017/ott?authSource=admin"

# Get a user ID
db.users.findOne({}, {_id: 1, username: 1})

# Get a movie ID
db.movies.findOne({}, {_id: 1, title: 1})

# Get a TV show ID
db.tvshows.findOne({}, {_id: 1, title: 1})
```

Update the Postman variables with these IDs for realistic testing.

## Testing Workflow

### 1. Health Check First
Run the Health Check request to ensure the service is running.

### 2. Add Items
1. Update `user_id` and `content_id` variables
2. Run "Add Item to List" request
3. Should return 202 Accepted

### 3. Wait for Cache Update
Since operations are asynchronous, wait 1-2 seconds before checking the list.

### 4. Get List
Run "Get My List" to see the added items.

### 5. Test Pagination
If you have more than 20 items, test pagination with Page 2.

### 6. Remove Item
Use the content ID from the list response to remove an item.

### 7. Test Error Scenarios
Run error scenario requests to verify error handling.

## Automated Tests

Each request includes automated tests that verify:
- Status codes
- Response structure
- Required fields

View test results in the **Test Results** tab after running requests.

## Tips

1. **Use Collection Runner**: Run all requests in sequence
2. **Save Responses**: Save example responses for documentation
3. **Create Environment**: Create a Postman Environment for different stages (dev, staging, prod)
4. **Use Pre-request Scripts**: Automatically set variables based on previous responses

## Example Environment

Create a Postman Environment with:

```json
{
  "base_url": "http://localhost:3000",
  "user_id": "user-1",
  "content_id": "movie-1"
}
```


