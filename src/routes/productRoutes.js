const express = require('express');
const { body, param, query } = require('express-validator');

const productController = require('../controllers/productController');
const { authenticate, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

const productBodyRules = [
  body('category_id')
    .isInt({ min: 1 })
    .withMessage('Category ID must be a positive integer')
    .toInt(),
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Product name is required')
    .isLength({ max: 120 })
    .withMessage('Product name must be 120 characters or fewer'),
  body('description')
    .optional({ nullable: true })
    .trim(),
  body('price')
    .isFloat({ min: 0 })
    .withMessage('Price must be a positive number')
    .toFloat(),
  body('quantity')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Quantity must be a non-negative integer')
    .toInt(),
  body('reorder_level')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Reorder level must be a non-negative integer')
    .toInt()
];

router.get(
  '/',
  [
    query('category_id').optional().isInt({ min: 1 }).withMessage('Category ID must be a positive integer'),
    query('min_price').optional().isFloat({ min: 0 }).withMessage('Minimum price must be positive'),
    query('max_price').optional().isFloat({ min: 0 }).withMessage('Maximum price must be positive'),
    query('min_quantity').optional().isInt({ min: 0 }).withMessage('Minimum quantity must be positive'),
    query('max_quantity').optional().isInt({ min: 0 }).withMessage('Maximum quantity must be positive'),
    query('sort_by')
      .optional()
      .isIn(['name', 'price', 'quantity', 'category_name', 'created_at'])
      .withMessage('Sort field must be name, price, quantity, category_name, or created_at'),
    query('sort_order')
      .optional()
      .isIn(['asc', 'desc'])
      .withMessage('Sort order must be asc or desc')
  ],
  validate,
  productController.listProducts
);

router.get(
  '/:id',
  [param('id').isInt({ min: 1 }).withMessage('Product ID must be a positive integer')],
  validate,
  productController.getProduct
);

router.post(
  '/',
  authenticate,
  authorize('admin', 'sales_manager'),
  productBodyRules,
  validate,
  productController.createProduct
);

router.put(
  '/:id',
  authenticate,
  authorize('admin', 'sales_manager'),
  [param('id').isInt({ min: 1 }).withMessage('Product ID must be a positive integer'), ...productBodyRules],
  validate,
  productController.updateProduct
);

router.delete(
  '/:id',
  authenticate,
  authorize('admin'),
  [param('id').isInt({ min: 1 }).withMessage('Product ID must be a positive integer')],
  validate,
  productController.deleteProduct
);

module.exports = router;
