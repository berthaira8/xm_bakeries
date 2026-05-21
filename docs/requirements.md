# XM Bakeries Backend Requirements

## Business Problem

XM Bakeries currently records sales and inventory data manually in Microsoft Excel. This makes it difficult to track inventory levels, receive remote customer orders, generate automatic reports, and manage customer information in real time.

## Main System Requirements

1. Users should be able to add products with name, price, category, and quantity.
2. Users should be able to search products by price range, category, quantity, and product name.
3. Customers should be able to place orders remotely.
4. Customers should be able to track order delivery status and delivery location.
5. Customers should be able to view previous orders and purchase reports.
6. Users should be able to filter and sort product search results.
7. The system should track inventory levels for all products.
8. The system should generate sales and inventory reports.
9. The system should manage customer information in real time.
10. The system should use middleware for authentication, validation, and request handling.

## Main Users

- Admin: manages users, products, categories, inventory, orders, and reports.
- Sales Manager: records sales, manages products, tracks inventory, and views reports.
- Customer: places orders, tracks delivery, and views purchase history.

## Technology Stack

- Node.js
- Express.js
- MySQL
- mysql2
- JSON Web Token authentication
- express-validator for input validation
