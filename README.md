# XM Bakeries Backend

Backend API for XM Bakeries, built with Node.js, Express, MySQL, JWT authentication, role-based authorization, product inventory, customer management, order processing, tracking, and reports.

## Tech Stack

- Node.js
- Express
- MySQL using `mysql2`
- JWT authentication using `jsonwebtoken`
- Password hashing using `bcryptjs`
- Request validation using `express-validator`
- Security middleware using `helmet` and `cors`

## Features

- User registration, login, and profile lookup
- Role-based access for `admin`, `sales_manager`, and `customer`
- Product listing, search, filtering, sorting, creation, update, and deletion
- Customer CRUD for staff users
- Order placement with automatic inventory deduction
- Order listing, order detail, tracking, and status updates
- Sales and inventory reports
- Swagger UI documentation page and OpenAPI JSON endpoint

## Project Structure

```text
xm-bakeries-backend/
  database/
    schema.sql
  docs/
    database-design.md
    deployment.md
    postman_collection.json
    requirements.md
  src/
    config/
      database.js
    controllers/
      authController.js
      customerController.js
      orderController.js
      productController.js
      reportController.js
    docs/
      openapi.js
    middleware/
      auth.js
      errorHandler.js
      validate.js
    routes/
      authRoutes.js
      customerRoutes.js
      docsRoutes.js
      orderRoutes.js
      productRoutes.js
      protectedRoutes.js
      reportRoutes.js
    scripts/
      createTables.js
    app.js
    server.js
  .env.example
  package.json
  README.md
```

## Setup

Install dependencies:

```bash
npm install
```

Create `.env` from `.env.example`:

```bash
cp .env.example .env
```

Configure the environment variables:

```env
PORT=5000
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=xm_bakeries
JWT_SECRET=change_this_secret_before_deployment
```

Create the database and tables:

```bash
npm run db:create
```

Start the server:

```bash
npm start
```

For development with auto-reload:

```bash
npm run dev
```

Default base URL:

```text
http://localhost:5000
```

## Scripts

| Script | Description |
| --- | --- |
| `npm start` | Starts the API server |
| `npm run dev` | Starts the API server with nodemon |
| `npm run db:create` | Creates the MySQL database and tables from `database/schema.sql` |

## Database Tables

| Table | Purpose |
| --- | --- |
| `users` | Stores admins, sales managers, and customers |
| `categories` | Stores product categories |
| `products` | Stores bakery products and inventory quantities |
| `orders` | Stores customer orders |
| `order_items` | Stores products inside each order |
| `inventory_transactions` | Stores inventory changes caused by orders |

Important relationships:

- `products.category_id` references `categories.id`
- `orders.customer_id` references `users.id`
- `order_items.order_id` references `orders.id`
- `order_items.product_id` references `products.id`
- `inventory_transactions.product_id` references `products.id`
- `inventory_transactions.created_by` references `users.id`

## Authentication

Protected routes require a JWT token in the `Authorization` header:

```http
Authorization: Bearer <token>
```

Roles:

| Role | Access |
| --- | --- |
| `admin` | Full access, including deleting products and customers |
| `sales_manager` | Manage products, customers, orders, and reports, but cannot delete products |
| `customer` | Place orders, view own orders, and track own orders |

## Common Error Responses

```json
{
  "message": "Authentication token is required"
}
```

```json
{
  "message": "You are not allowed to access this route"
}
```

Validation errors return a `400` response with an `errors` array.

## Health and Documentation

### GET `/`

Returns API welcome status.

### GET `/health`

Returns service health.

### GET `/api-docs`

Opens the Swagger UI documentation page.

### GET `/api-docs/openapi.json`

Returns the OpenAPI JSON document.

## Auth Endpoints

### POST `/api/auth/register`

Registers a new user. If `role` is not provided, the user becomes a `customer`.

Request:

```json
{
  "full_name": "Customer User",
  "email": "customer@example.com",
  "password": "Password123",
  "role": "customer",
  "phone": "0780000000",
  "address": "Kigali"
}
```

Success response:

```json
{
  "message": "User registered successfully",
  "token": "jwt-token",
  "user": {
    "id": 1,
    "full_name": "Customer User",
    "email": "customer@example.com",
    "role": "customer",
    "phone": "0780000000",
    "address": "Kigali"
  }
}
```

### POST `/api/auth/login`

Logs in a user and returns a JWT token.

Request:

```json
{
  "email": "customer@example.com",
  "password": "Password123"
}
```

### GET `/api/auth/me`

Returns the currently authenticated user. Requires a JWT token.

## Product Endpoints

### GET `/api/products`

Lists products. This endpoint is public.

Supported query parameters:

| Parameter | Description |
| --- | --- |
| `name` | Search by product name |
| `category_id` | Filter by category |
| `min_price` | Filter by minimum price |
| `max_price` | Filter by maximum price |
| `min_quantity` | Filter by minimum quantity |
| `max_quantity` | Filter by maximum quantity |
| `sort_by` | `name`, `price`, `quantity`, `category_name`, or `created_at` |
| `sort_order` | `asc` or `desc` |

Example:

```http
GET /api/products?name=cake&sort_by=price&sort_order=asc
```

### GET `/api/products/:id`

Returns one product by ID. This endpoint is public.

### POST `/api/products`

Creates a product. Requires `admin` or `sales_manager`.

Request:

```json
{
  "category_id": 1,
  "name": "Chocolate Cake",
  "description": "Small chocolate cake",
  "price": 5000,
  "quantity": 20,
  "reorder_level": 5
}
```

### PUT `/api/products/:id`

Updates a product. Requires `admin` or `sales_manager`.

Request:

```json
{
  "category_id": 1,
  "name": "Updated Chocolate Cake",
  "description": "Updated description",
  "price": 5500,
  "quantity": 25,
  "reorder_level": 6
}
```

### DELETE `/api/products/:id`

Deletes a product. Requires `admin`.

Success response:

```json
{
  "message": "Product deleted successfully"
}
```

If the product is used in existing orders, the API returns `409`.

## Customer Endpoints

All customer endpoints require `admin` or `sales_manager`.

### GET `/api/customers`

Lists all users with the `customer` role.

### GET `/api/customers/:id`

Returns one customer.

### POST `/api/customers`

Creates a customer.

Request:

```json
{
  "full_name": "Customer User",
  "email": "customer@example.com",
  "password": "Password123",
  "phone": "0780000000",
  "address": "Kigali"
}
```

### PUT `/api/customers/:id`

Updates a customer. Password is optional.

Request:

```json
{
  "full_name": "Updated Customer",
  "email": "updated@example.com",
  "password": "NewPassword123",
  "phone": "0780000001",
  "address": "Kigali"
}
```

### DELETE `/api/customers/:id`

Deletes a customer.

If the customer has existing orders, the API returns `409`.

## Order Endpoints

All order endpoints require a JWT token.

### POST `/api/orders`

Places an order and deducts inventory.

Customers place orders for themselves. Staff users must include `customer_id`.

Request:

```json
{
  "customer_id": 1,
  "delivery_location": "Kigali",
  "items": [
    {
      "product_id": 1,
      "quantity": 2
    }
  ]
}
```

Possible errors:

- `400` if the customer or product does not exist
- `409` if product stock is insufficient

### GET `/api/orders`

Lists orders.

- `customer` users see only their own orders.
- `admin` and `sales_manager` users see all orders.
- Staff users can filter by `customer_id`.

Example:

```http
GET /api/orders?customer_id=1
```

### GET `/api/orders/:id`

Returns one order with its items.

Customers can only access their own orders.

### GET `/api/orders/:id/tracking`

Returns order tracking information.

Tracking statuses:

- `pending`
- `confirmed`
- `delivering`
- `delivered`
- `cancelled`

### PATCH `/api/orders/:id/status`

Updates an order status. Requires `admin` or `sales_manager`.

Request:

```json
{
  "order_status": "confirmed"
}
```

Allowed statuses:

- `pending`
- `confirmed`
- `delivering`
- `delivered`
- `cancelled`

## Report Endpoints

Report endpoints require `admin` or `sales_manager`.

### GET `/api/reports/sales`

Returns sales summary, sales by product, and sales by day.

Supported query parameters:

| Parameter | Description |
| --- | --- |
| `start_date` | Start date in `YYYY-MM-DD` format |
| `end_date` | End date in `YYYY-MM-DD` format |

Example:

```http
GET /api/reports/sales?start_date=2026-01-01&end_date=2026-01-31
```

### GET `/api/reports/inventory`

Returns inventory summary, low-stock products, and inventory grouped by category.

## Protected Test Endpoints

### GET `/api/protected/customer`

Requires `customer` or `admin`.

### GET `/api/protected/admin`

Requires `admin`.

## Testing with Postman

Import:

```text
docs/postman_collection.json
```

Recommended flow:

1. Register or login as an admin.
2. Copy the returned token.
3. Add it to protected requests as `Authorization: Bearer <token>`.
4. Create categories directly in the database if needed.
5. Create products.
6. Register or create a customer.
7. Place an order.
8. Check order tracking and reports.

## Notes

- `JWT_SECRET` must be changed before deployment.
- Product deletion is restricted if the product appears in existing orders.
- Customer deletion is restricted if the customer has existing orders.
- Orders automatically reduce product inventory and create inventory transaction records.
