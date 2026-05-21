const bcrypt = require('bcryptjs');

const { pool } = require('../config/database');

function publicCustomer(customer) {
  return {
    id: customer.id,
    full_name: customer.full_name,
    email: customer.email,
    role: customer.role,
    phone: customer.phone,
    address: customer.address,
    created_at: customer.created_at,
    updated_at: customer.updated_at
  };
}

async function listCustomers(req, res, next) {
  try {
    const [customers] = await pool.query(
      `SELECT id, full_name, email, role, phone, address, created_at, updated_at
       FROM users
       WHERE role = 'customer'
       ORDER BY created_at DESC`
    );

    return res.json({ customers });
  } catch (error) {
    return next(error);
  }
}

async function getCustomer(req, res, next) {
  try {
    const [customers] = await pool.query(
      `SELECT id, full_name, email, role, phone, address, created_at, updated_at
       FROM users
       WHERE id = ? AND role = 'customer'
       LIMIT 1`,
      [req.params.id]
    );

    if (customers.length === 0) {
      return res.status(404).json({ message: 'Customer not found' });
    }

    return res.json({ customer: customers[0] });
  } catch (error) {
    return next(error);
  }
}

async function createCustomer(req, res, next) {
  try {
    const { full_name, email, password, phone = null, address = null } = req.body;

    const [existingUsers] = await pool.query(
      'SELECT id FROM users WHERE email = ? LIMIT 1',
      [email]
    );

    if (existingUsers.length > 0) {
      return res.status(409).json({ message: 'Email is already registered' });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const [result] = await pool.query(
      `INSERT INTO users (full_name, email, password_hash, role, phone, address)
       VALUES (?, ?, ?, 'customer', ?, ?)`,
      [full_name, email, passwordHash, phone, address]
    );

    return res.status(201).json({
      message: 'Customer created successfully',
      customer: publicCustomer({
        id: result.insertId,
        full_name,
        email,
        role: 'customer',
        phone,
        address
      })
    });
  } catch (error) {
    return next(error);
  }
}

async function updateCustomer(req, res, next) {
  try {
    const { full_name, email, password, phone = null, address = null } = req.body;

    const [customers] = await pool.query(
      'SELECT id FROM users WHERE id = ? AND role = ? LIMIT 1',
      [req.params.id, 'customer']
    );

    if (customers.length === 0) {
      return res.status(404).json({ message: 'Customer not found' });
    }

    const [existingUsers] = await pool.query(
      'SELECT id FROM users WHERE email = ? AND id <> ? LIMIT 1',
      [email, req.params.id]
    );

    if (existingUsers.length > 0) {
      return res.status(409).json({ message: 'Email is already registered' });
    }

    if (password) {
      const passwordHash = await bcrypt.hash(password, 12);

      await pool.query(
        `UPDATE users
         SET full_name = ?, email = ?, password_hash = ?, phone = ?, address = ?
         WHERE id = ? AND role = 'customer'`,
        [full_name, email, passwordHash, phone, address, req.params.id]
      );
    } else {
      await pool.query(
        `UPDATE users
         SET full_name = ?, email = ?, phone = ?, address = ?
         WHERE id = ? AND role = 'customer'`,
        [full_name, email, phone, address, req.params.id]
      );
    }

    return res.json({ message: 'Customer updated successfully' });
  } catch (error) {
    return next(error);
  }
}

async function deleteCustomer(req, res, next) {
  try {
    const [result] = await pool.query(
      "DELETE FROM users WHERE id = ? AND role = 'customer'",
      [req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Customer not found' });
    }

    return res.json({ message: 'Customer deleted successfully' });
  } catch (error) {
    if (error.code === 'ER_ROW_IS_REFERENCED_2') {
      return res.status(409).json({
        message: 'Customer cannot be deleted because they have existing orders'
      });
    }

    return next(error);
  }
}

module.exports = {
  listCustomers,
  getCustomer,
  createCustomer,
  updateCustomer,
  deleteCustomer
};
