const { pool } = require('../config/database');

function canManageOrders(user) {
  return ['admin', 'sales_manager'].includes(user.role);
}

async function buildOrderResponse(connection, orderId) {
  const [orders] = await connection.query(
    `SELECT o.id, o.customer_id, u.full_name AS customer_name, o.order_status,
            o.delivery_location, o.total_amount, o.order_date, o.updated_at
     FROM orders o
     JOIN users u ON u.id = o.customer_id
     WHERE o.id = ?
     LIMIT 1`,
    [orderId]
  );

  const [items] = await connection.query(
    `SELECT oi.id, oi.product_id, p.name AS product_name, oi.quantity,
            oi.unit_price, oi.line_total
     FROM order_items oi
     JOIN products p ON p.id = oi.product_id
     WHERE oi.order_id = ?
     ORDER BY oi.id ASC`,
    [orderId]
  );

  return {
    ...orders[0],
    items
  };
}

async function placeOrder(req, res, next) {
  const connection = await pool.getConnection();

  try {
    const customerId = canManageOrders(req.user)
      ? req.body.customer_id
      : req.user.id;
    const { delivery_location, items } = req.body;

    await connection.beginTransaction();

    if (canManageOrders(req.user) && !customerId) {
      await connection.rollback();
      return res.status(400).json({ message: 'Customer ID is required when staff place orders' });
    }

    const [customers] = await connection.query(
      "SELECT id FROM users WHERE id = ? AND role = 'customer' LIMIT 1",
      [customerId]
    );

    if (customers.length === 0) {
      await connection.rollback();
      return res.status(400).json({ message: 'Customer does not exist' });
    }

    const itemTotalsByProduct = new Map();

    for (const item of items) {
      itemTotalsByProduct.set(
        item.product_id,
        (itemTotalsByProduct.get(item.product_id) || 0) + item.quantity
      );
    }

    const productIds = Array.from(itemTotalsByProduct.keys());
    const placeholders = productIds.map(() => '?').join(', ');
    const [products] = await connection.query(
      `SELECT id, name, price, quantity
       FROM products
       WHERE id IN (${placeholders})
       FOR UPDATE`,
      productIds
    );

    if (products.length !== productIds.length) {
      await connection.rollback();
      return res.status(400).json({ message: 'One or more products do not exist' });
    }

    const productsById = new Map(products.map((product) => [product.id, product]));
    let totalAmount = 0;
    const orderItems = [];

    for (const [productId, quantity] of itemTotalsByProduct) {
      const product = productsById.get(productId);

      if (product.quantity < quantity) {
        await connection.rollback();
        return res.status(409).json({
          message: `Insufficient stock for ${product.name}`,
          product_id: product.id,
          available_quantity: product.quantity
        });
      }

      const unitPrice = Number(product.price);
      const lineTotal = unitPrice * quantity;
      totalAmount += lineTotal;
      orderItems.push({
        product_id: product.id,
        quantity,
        unit_price: unitPrice,
        line_total: lineTotal
      });
    }

    const [orderResult] = await connection.query(
      `INSERT INTO orders (customer_id, delivery_location, total_amount)
       VALUES (?, ?, ?)`,
      [customerId, delivery_location, totalAmount]
    );

    for (const item of orderItems) {
      await connection.query(
        `INSERT INTO order_items (order_id, product_id, quantity, unit_price, line_total)
         VALUES (?, ?, ?, ?, ?)`,
        [
          orderResult.insertId,
          item.product_id,
          item.quantity,
          item.unit_price,
          item.line_total
        ]
      );

      await connection.query(
        'UPDATE products SET quantity = quantity - ? WHERE id = ?',
        [item.quantity, item.product_id]
      );

      await connection.query(
        `INSERT INTO inventory_transactions (product_id, transaction_type, quantity, reason, created_by)
         VALUES (?, 'stock_out', ?, ?, ?)`,
        [item.product_id, item.quantity, `Order #${orderResult.insertId}`, req.user.id]
      );
    }

    const order = await buildOrderResponse(connection, orderResult.insertId);
    await connection.commit();

    return res.status(201).json({
      message: 'Order placed successfully',
      order
    });
  } catch (error) {
    await connection.rollback();
    return next(error);
  } finally {
    connection.release();
  }
}

async function listOrders(req, res, next) {
  try {
    const values = [];
    let whereClause = '';

    if (canManageOrders(req.user)) {
      if (req.query.customer_id) {
        whereClause = 'WHERE o.customer_id = ?';
        values.push(req.query.customer_id);
      }
    } else {
      whereClause = 'WHERE o.customer_id = ?';
      values.push(req.user.id);
    }

    const [orders] = await pool.query(
      `SELECT o.id, o.customer_id, u.full_name AS customer_name, o.order_status,
              o.delivery_location, o.total_amount, o.order_date, o.updated_at
       FROM orders o
       JOIN users u ON u.id = o.customer_id
       ${whereClause}
       ORDER BY o.order_date DESC`,
      values
    );

    return res.json({ orders });
  } catch (error) {
    return next(error);
  }
}

async function getOrder(req, res, next) {
  const connection = await pool.getConnection();

  try {
    const [orders] = await connection.query(
      `SELECT id, customer_id
       FROM orders
       WHERE id = ?
       LIMIT 1`,
      [req.params.id]
    );

    if (orders.length === 0) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (!canManageOrders(req.user) && orders[0].customer_id !== req.user.id) {
      return res.status(403).json({ message: 'You are not allowed to access this order' });
    }

    const order = await buildOrderResponse(connection, req.params.id);
    return res.json({ order });
  } catch (error) {
    return next(error);
  } finally {
    connection.release();
  }
}

async function trackOrder(req, res, next) {
  const connection = await pool.getConnection();

  try {
    const [orders] = await connection.query(
      `SELECT o.id, o.customer_id, u.full_name AS customer_name, o.order_status,
              o.delivery_location, o.order_date, o.updated_at
       FROM orders o
       JOIN users u ON u.id = o.customer_id
       WHERE o.id = ?
       LIMIT 1`,
      [req.params.id]
    );

    if (orders.length === 0) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (!canManageOrders(req.user) && orders[0].customer_id !== req.user.id) {
      return res.status(403).json({ message: 'You are not allowed to track this order' });
    }

    const order = orders[0];
    const statuses = ['pending', 'confirmed', 'delivering', 'delivered'];
    const currentIndex = statuses.indexOf(order.order_status);
    const tracking = statuses.map((status, index) => ({
      status,
      completed: currentIndex >= index,
      current: currentIndex === index
    }));

    if (order.order_status === 'cancelled') {
      tracking.push({
        status: 'cancelled',
        completed: true,
        current: true
      });
    }

    return res.json({
      order: {
        ...order,
        tracking
      }
    });
  } catch (error) {
    return next(error);
  } finally {
    connection.release();
  }
}

async function updateOrderStatus(req, res, next) {
  try {
    if (!canManageOrders(req.user)) {
      return res.status(403).json({ message: 'You are not allowed to update order status' });
    }

    const [orders] = await pool.query(
      'SELECT id FROM orders WHERE id = ? LIMIT 1',
      [req.params.id]
    );

    if (orders.length === 0) {
      return res.status(404).json({ message: 'Order not found' });
    }

    await pool.query(
      'UPDATE orders SET order_status = ? WHERE id = ?',
      [req.body.order_status, req.params.id]
    );

    return res.json({ message: 'Order status updated successfully' });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  placeOrder,
  listOrders,
  getOrder,
  trackOrder,
  updateOrderStatus
};
