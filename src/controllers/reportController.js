const { pool } = require('../config/database');

function buildDateFilter(query, columnName) {
  const conditions = [];
  const values = [];

  if (query.start_date) {
    conditions.push(`${columnName} >= ?`);
    values.push(query.start_date);
  }

  if (query.end_date) {
    conditions.push(`${columnName} < DATE_ADD(?, INTERVAL 1 DAY)`);
    values.push(query.end_date);
  }

  return {
    clause: conditions.length ? `WHERE ${conditions.join(' AND ')}` : '',
    values
  };
}

async function salesReport(req, res, next) {
  try {
    const dateFilter = buildDateFilter(req.query, 'o.order_date');
    const completedStatuses = ['confirmed', 'delivering', 'delivered'];

    const [salesSummaryRows] = await pool.query(
      `SELECT COUNT(DISTINCT o.id) AS order_count,
              COALESCE(SUM(o.total_amount), 0) AS total_sales
       FROM orders o
       ${dateFilter.clause}
       ${dateFilter.clause ? 'AND' : 'WHERE'} o.order_status IN (?, ?, ?)`,
      [...dateFilter.values, ...completedStatuses]
    );

    const [itemSummaryRows] = await pool.query(
      `SELECT COALESCE(SUM(oi.quantity), 0) AS items_sold
       FROM order_items oi
       JOIN orders o ON o.id = oi.order_id
       ${dateFilter.clause}
       ${dateFilter.clause ? 'AND' : 'WHERE'} o.order_status IN (?, ?, ?)`,
      [...dateFilter.values, ...completedStatuses]
    );

    const [byProduct] = await pool.query(
      `SELECT p.id AS product_id, p.name AS product_name,
              COALESCE(SUM(oi.quantity), 0) AS quantity_sold,
              COALESCE(SUM(oi.line_total), 0) AS revenue
       FROM order_items oi
       JOIN orders o ON o.id = oi.order_id
       JOIN products p ON p.id = oi.product_id
       ${dateFilter.clause}
       ${dateFilter.clause ? 'AND' : 'WHERE'} o.order_status IN (?, ?, ?)
       GROUP BY p.id, p.name
       ORDER BY revenue DESC`,
      [...dateFilter.values, ...completedStatuses]
    );

    const [byDay] = await pool.query(
      `SELECT DATE(o.order_date) AS sale_date,
              COUNT(*) AS order_count,
              COALESCE(SUM(o.total_amount), 0) AS total_sales
       FROM orders o
       ${dateFilter.clause}
       ${dateFilter.clause ? 'AND' : 'WHERE'} o.order_status IN (?, ?, ?)
       GROUP BY DATE(o.order_date)
       ORDER BY sale_date ASC`,
      [...dateFilter.values, ...completedStatuses]
    );

    return res.json({
      filters: {
        start_date: req.query.start_date || null,
        end_date: req.query.end_date || null
      },
      summary: {
        ...salesSummaryRows[0],
        items_sold: itemSummaryRows[0].items_sold
      },
      by_product: byProduct,
      by_day: byDay
    });
  } catch (error) {
    return next(error);
  }
}

async function inventoryReport(req, res, next) {
  try {
    const [summaryRows] = await pool.query(
      `SELECT COUNT(*) AS product_count,
              COALESCE(SUM(quantity), 0) AS total_units,
              COALESCE(SUM(quantity * price), 0) AS inventory_value,
              SUM(CASE WHEN quantity <= reorder_level THEN 1 ELSE 0 END) AS low_stock_count
       FROM products`
    );

    const [lowStock] = await pool.query(
      `SELECT p.id, p.name, c.name AS category_name, p.quantity, p.reorder_level,
              p.price, (p.quantity * p.price) AS stock_value
       FROM products p
       JOIN categories c ON c.id = p.category_id
       WHERE p.quantity <= p.reorder_level
       ORDER BY p.quantity ASC, p.name ASC`
    );

    const [byCategory] = await pool.query(
      `SELECT c.id AS category_id, c.name AS category_name,
              COUNT(p.id) AS product_count,
              COALESCE(SUM(p.quantity), 0) AS total_units,
              COALESCE(SUM(p.quantity * p.price), 0) AS inventory_value
       FROM categories c
       LEFT JOIN products p ON p.category_id = c.id
       GROUP BY c.id, c.name
       ORDER BY c.name ASC`
    );

    return res.json({
      summary: summaryRows[0],
      low_stock: lowStock,
      by_category: byCategory
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  salesReport,
  inventoryReport
};
