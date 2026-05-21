const express = require('express');
const { body, param } = require('express-validator');

const customerController = require('../controllers/customerController');
const { authenticate, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

function passwordRules(isOptional = false) {
  const chain = body('password');

  if (isOptional) {
    chain.optional();
  }

  return chain
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters long')
    .matches(/[A-Z]/)
    .withMessage('Password must contain at least one uppercase letter')
    .matches(/[a-z]/)
    .withMessage('Password must contain at least one lowercase letter')
    .matches(/[0-9]/)
    .withMessage('Password must contain at least one number');
}

const customerBodyRules = [
  body('full_name')
    .trim()
    .notEmpty()
    .withMessage('Full name is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('Full name must be between 2 and 100 characters'),
  body('email')
    .trim()
    .isEmail()
    .withMessage('A valid email is required')
    .normalizeEmail(),
  body('phone')
    .optional({ nullable: true })
    .trim()
    .isLength({ max: 30 })
    .withMessage('Phone must be 30 characters or fewer'),
  body('address')
    .optional({ nullable: true })
    .trim()
    .isLength({ max: 255 })
    .withMessage('Address must be 255 characters or fewer')
];

router.use(authenticate, authorize('admin', 'sales_manager'));

router.get('/', customerController.listCustomers);

router.get(
  '/:id',
  [param('id').isInt({ min: 1 }).withMessage('Customer ID must be a positive integer')],
  validate,
  customerController.getCustomer
);

router.post(
  '/',
  [...customerBodyRules, passwordRules()],
  validate,
  customerController.createCustomer
);

router.put(
  '/:id',
  [
    param('id').isInt({ min: 1 }).withMessage('Customer ID must be a positive integer'),
    ...customerBodyRules,
    passwordRules(true)
  ],
  validate,
  customerController.updateCustomer
);

router.delete(
  '/:id',
  [param('id').isInt({ min: 1 }).withMessage('Customer ID must be a positive integer')],
  validate,
  customerController.deleteCustomer
);

module.exports = router;
