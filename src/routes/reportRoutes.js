const express = require('express');
const { query } = require('express-validator');

const reportController = require('../controllers/reportController');
const { authenticate, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

router.use(authenticate, authorize('admin', 'sales_manager'));

router.get(
  '/sales',
  [
    query('start_date')
      .optional()
      .isISO8601()
      .withMessage('Start date must be a valid date in YYYY-MM-DD format'),
    query('end_date')
      .optional()
      .isISO8601()
      .withMessage('End date must be a valid date in YYYY-MM-DD format')
  ],
  validate,
  reportController.salesReport
);

router.get('/inventory', reportController.inventoryReport);

module.exports = router;
