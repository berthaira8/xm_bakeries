const express = require('express');
const { body, param, query } = require('express-validator');

const orderController = require('../controllers/orderController');
const { authenticate, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

router.use(authenticate);

router.post(
  '/',
  [
    body('customer_id')
      .optional()
      .isInt({ min: 1 })
      .withMessage('Customer ID must be a positive integer')
      .toInt(),
    body('delivery_location')
      .trim()
      .notEmpty()
      .withMessage('Delivery location is required')
      .isLength({ max: 255 })
      .withMessage('Delivery location must be 255 characters or fewer'),
    body('items')
      .isArray({ min: 1 })
      .withMessage('At least one order item is required'),
    body('items.*.product_id')
      .isInt({ min: 1 })
      .withMessage('Product ID must be a positive integer')
      .toInt(),
    body('items.*.quantity')
      .isInt({ min: 1 })
      .withMessage('Quantity must be at least 1')
      .toInt()
  ],
  validate,
  orderController.placeOrder
);

router.get(
  '/',
  [
    query('customer_id')
      .optional()
      .isInt({ min: 1 })
      .withMessage('Customer ID must be a positive integer')
      .toInt()
  ],
  validate,
  orderController.listOrders
);

router.get(
  '/:id',
  [param('id').isInt({ min: 1 }).withMessage('Order ID must be a positive integer')],
  validate,
  orderController.getOrder
);

router.get(
  '/:id/tracking',
  [param('id').isInt({ min: 1 }).withMessage('Order ID must be a positive integer')],
  validate,
  orderController.trackOrder
);

router.patch(
  '/:id/status',
  authorize('admin', 'sales_manager'),
  [
    param('id').isInt({ min: 1 }).withMessage('Order ID must be a positive integer'),
    body('order_status')
      .isIn(['pending', 'confirmed', 'delivering', 'delivered', 'cancelled'])
      .withMessage('Order status must be pending, confirmed, delivering, delivered, or cancelled')
  ],
  validate,
  orderController.updateOrderStatus
);

module.exports = router;
