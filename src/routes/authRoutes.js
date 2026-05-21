const express = require('express');
const { body } = require('express-validator');

const authController = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

router.post(
  '/register',
  [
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
    body('password')
      .isLength({ min: 8 })
      .withMessage('Password must be at least 8 characters long')
      .matches(/[A-Z]/)
      .withMessage('Password must contain at least one uppercase letter')
      .matches(/[a-z]/)
      .withMessage('Password must contain at least one lowercase letter')
      .matches(/[0-9]/)
      .withMessage('Password must contain at least one number'),
    body('role')
      .optional()
      .isIn(['admin', 'sales_manager', 'customer'])
      .withMessage('Role must be admin, sales_manager, or customer'),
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
  ],
  validate,
  authController.register
);

router.post(
  '/login',
  [
    body('email')
      .trim()
      .isEmail()
      .withMessage('A valid email is required')
      .normalizeEmail(),
    body('password')
      .notEmpty()
      .withMessage('Password is required')
  ],
  validate,
  authController.login
);

router.get('/me', authenticate, authController.me);

module.exports = router;
