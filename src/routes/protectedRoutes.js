const express = require('express');

const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/customer', authenticate, authorize('customer', 'admin'), (req, res) => {
  res.json({
    message: 'Customer protected route accessed successfully',
    user: req.user
  });
});

router.get('/admin', authenticate, authorize('admin'), (req, res) => {
  res.json({
    message: 'Admin protected route accessed successfully',
    user: req.user
  });
});

module.exports = router;
