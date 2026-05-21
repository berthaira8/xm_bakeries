const { pool } = require('../config/database');

async function listProducts(req, res, next) {
  try {
    const {
      name,
      category_id,
      min_price,
      max_price,
      min_quantity,
      max_quantity,
      sort_by = 'created_at',
      sort_order = 'desc'
    } = req.query;
    const conditions = [];
    const values = [];
    const sortColumns = {
      name: 'p.name',
      price: 'p.price',
      quantity: 'p.quantity',
      category_name: 'c.name',
      created_at: 'p.created_at'
    };
    const sortColumn = sortColumns[sort_by] || sortColumns.created_at;
    const sortDirection = sort_order === 'asc' ? 'ASC' : 'DESC';

    if (name) {
      conditions.push('p.name LIKE ?');
      values.push(`%${name}%`);
    }

    if (category_id) {
      conditions.push('p.category_id = ?');
      values.push(category_id);
    }

    if (min_price) {
      conditions.push('p.price >= ?');
      values.push(min_price);
    }

    if (max_price) {
      conditions.push('p.price <= ?');
      values.push(max_price);
    }

    if (min_quantity) {
      conditions.push('p.quantity >= ?');
      values.push(min_quantity);
    }

    if (max_quantity) {
      conditions.push('p.quantity <= ?');
      values.push(max_quantity);
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const [products] = await pool.query(
      `SELECT p.id, p.category_id, c.name AS category_name, p.name, p.description,
              p.price, p.quantity, p.reorder_level, p.created_at, p.updated_at
       FROM products p
       JOIN categories c ON c.id = p.category_id
       ${whereClause}
       ORDER BY ${sortColumn} ${sortDirection}`,
      values
    );

    return res.json({ products });
  } catch (error) {
    return next(error);
  }
}

async function getProduct(req, res, next) {
  try {
    const [products] = await pool.query(
      `SELECT p.id, p.category_id, c.name AS category_name, p.name, p.description,
              p.price, p.quantity, p.reorder_level, p.created_at, p.updated_at
       FROM products p
       JOIN categories c ON c.id = p.category_id
       WHERE p.id = ?
       LIMIT 1`,
      [req.params.id]
    );

    if (products.length === 0) {
      return res.status(404).json({ message: 'Product not found' });
    }

    return res.json({ product: products[0] });
  } catch (error) {
    return next(error);
  }
}

async function createProduct(req, res, next) {
  try {
    const {
      category_id,
      name,
      description = null,
      price,
      quantity = 0,
      reorder_level = 10
    } = req.body;

    const [categories] = await pool.query(
      'SELECT id FROM categories WHERE id = ? LIMIT 1',
      [category_id]
    );

    if (categories.length === 0) {
      return res.status(400).json({ message: 'Category does not exist' });
    }

    const [result] = await pool.query(
      `INSERT INTO products (category_id, name, description, price, quantity, reorder_level)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [category_id, name, description, price, quantity, reorder_level]
    );

    return res.status(201).json({
      message: 'Product created successfully',
      product: {
        id: result.insertId,
        category_id,
        name,
        description,
        price,
        quantity,
        reorder_level
      }
    });
  } catch (error) {
    return next(error);
  }
}

async function updateProduct(req, res, next) {
  try {
    const {
      category_id,
      name,
      description = null,
      price,
      quantity,
      reorder_level
    } = req.body;

    const [products] = await pool.query(
      'SELECT id FROM products WHERE id = ? LIMIT 1',
      [req.params.id]
    );

    if (products.length === 0) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const [categories] = await pool.query(
      'SELECT id FROM categories WHERE id = ? LIMIT 1',
      [category_id]
    );

    if (categories.length === 0) {
      return res.status(400).json({ message: 'Category does not exist' });
    }

    await pool.query(
      `UPDATE products
       SET category_id = ?, name = ?, description = ?, price = ?, quantity = ?, reorder_level = ?
       WHERE id = ?`,
      [category_id, name, description, price, quantity, reorder_level, req.params.id]
    );

    return res.json({ message: 'Product updated successfully' });
  } catch (error) {
    return next(error);
  }
}

async function deleteProduct(req, res, next) {
  try {
    const [result] = await pool.query(
      'DELETE FROM products WHERE id = ?',
      [req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Product not found' });
    }

    return res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    if (error.code === 'ER_ROW_IS_REFERENCED_2') {
      return res.status(409).json({
        message: 'Product cannot be deleted because it is used in existing orders'
      });
    }

    return next(error);
  }
}

module.exports = {
  listProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct
};
