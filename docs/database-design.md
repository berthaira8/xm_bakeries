# Database Design

## Tables

### users

Stores admin, sales manager, and customer accounts.

Important fields:
- `full_name`
- `email`
- `password_hash`
- `role`
- `phone`
- `address`

### categories

Stores product categories such as bread, raw materials, and other bakery items.

Important fields:
- `name`
- `description`

### products

Stores products and inventory quantity.

Important fields:
- `category_id`
- `name`
- `price`
- `quantity`
- `reorder_level`

### orders

Stores customer orders and delivery tracking status.

Important fields:
- `customer_id`
- `order_status`
- `delivery_location`
- `total_amount`

### order_items

Stores products included in each order.

Important fields:
- `order_id`
- `product_id`
- `quantity`
- `unit_price`
- `line_total`

### inventory_transactions

Stores stock movement history for inventory reports.

Important fields:
- `product_id`
- `transaction_type`
- `quantity`
- `reason`
- `created_by`

## Relationships

- One category has many products.
- One customer has many orders.
- One order has many order items.
- One product can appear in many order items.
- One product has many inventory transactions.
