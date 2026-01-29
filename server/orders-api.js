import express from 'express';
import pool from './db.js';

const router = express.Router();

// 初始化示例数据接口
router.post('/orders/init-sample', async (req, res) => {
  try {
    const checkResult = await pool.query('SELECT COUNT(*) FROM orders');
    if (parseInt(checkResult.rows[0].count) > 0) {
      return res.json({ success: false, message: '数据已存在，无需重复初始化' });
    }

    const sampleOrders = [
      { order_number: 'ORD001', customer_name: '张三', cashier: '李收银', products: '红富士苹果×2, 香蕉×3', order_time: '2024-01-15 10:30:00', amount: 45.60, status: '已完成' },
      { order_number: 'ORD002', customer_name: '李四', cashier: '王收银', products: '脐橙×5, 西瓜×1', order_time: '2024-01-16 14:20:00', amount: 81.80, status: '配送中' },
      { order_number: 'ORD003', customer_name: '王五', cashier: '张收银', products: '巨峰葡萄×2, 草莓×1', order_time: '2024-01-17 09:15:00', amount: 61.00, status: '已支付' },
      { order_number: 'ORD004', customer_name: '赵六', cashier: '李收银', products: '水蜜桃×3, 猕猴桃×2', order_time: '2024-01-18 16:45:00', amount: 89.50, status: '待支付' },
      { order_number: 'ORD005', customer_name: '钱七', cashier: '王收银', products: '火龙果×2, 香蕉×4', order_time: '2024-01-19 11:30:00', amount: 52.20, status: '已完成' },
      { order_number: 'ORD006', customer_name: '孙八', cashier: '张收银', products: '红富士苹果×5, 脐橙×3', order_time: '2024-01-20 13:20:00', amount: 112.50, status: '已取消' },
      { order_number: 'ORD007', customer_name: '周九', cashier: '李收银', products: '西瓜×2, 草莓×2', order_time: '2024-01-21 15:10:00', amount: 61.60, status: '配送中' },
      { order_number: 'ORD008', customer_name: '吴十', cashier: '王收银', products: '巨峰葡萄×3, 水蜜桃×2', order_time: '2024-01-22 10:00:00', amount: 87.00, status: '已支付' },
      { order_number: 'ORD009', customer_name: '郑一', cashier: '张收银', products: '猕猴桃×4, 火龙果×1', order_time: '2024-01-23 14:30:00', amount: 94.00, status: '已完成' },
      { order_number: 'ORD010', customer_name: '王二', cashier: '李收银', products: '香蕉×5, 红富士苹果×3', order_time: '2024-01-24 16:00:00', amount: 70.40, status: '待支付' }
    ];

    for (const order of sampleOrders) {
      await pool.query(
        `INSERT INTO orders (order_number, customer_name, cashier, products, order_time, amount, status)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [order.order_number, order.customer_name, order.cashier, order.products, order.order_time, order.amount, order.status]
      );
    }

    res.json({ success: true, message: '示例订单数据初始化成功' });
  } catch (error) {
    console.error('初始化示例订单数据错误:', error);
    res.status(500).json({ success: false, message: '服务器错误' });
  }
});

// 获取所有订单（支持搜索和排序）
router.get('/orders', async (req, res) => {
  try {
    const { search, sortBy, sortOrder } = req.query;
    
    let query = 'SELECT * FROM orders WHERE 1=1';
    const params = [];
    let paramIndex = 1;

    // 搜索功能
    if (search) {
      query += ` AND (order_number ILIKE $${paramIndex} OR customer_name ILIKE $${paramIndex} OR products ILIKE $${paramIndex})`;
      params.push(`%${search}%`);
      paramIndex++;
    }

    // 排序功能
    const validSortFields = ['order_number', 'order_time'];
    if (sortBy && validSortFields.includes(sortBy)) {
      const order = sortOrder === 'desc' ? 'DESC' : 'ASC';
      query += ` ORDER BY ${sortBy} ${order}`;
    } else {
      query += ' ORDER BY id DESC';
    }

    const result = await pool.query(query, params);
    res.json({ success: true, data: result.rows });
  } catch (error) {
    console.error('获取订单列表错误:', error);
    res.status(500).json({ success: false, message: '服务器错误' });
  }
});

// 获取订单统计（按日期）
router.get('/orders/statistics', async (req, res) => {
  try {
    const { date, type } = req.query; // type: 'day' 或 'month'
    
    let query;
    if (type === 'month') {
      // 按月统计
      const yearMonth = date ? date.substring(0, 7) : new Date().toISOString().substring(0, 7);
      query = `
        SELECT 
          DATE(order_time) as date,
          COUNT(*) as order_count,
          SUM(amount) as total_amount
        FROM orders
        WHERE status IN ('已支付', '已完成', '配送中')
        AND TO_CHAR(order_time, 'YYYY-MM') = $1
        GROUP BY DATE(order_time)
        ORDER BY date
      `;
      const result = await pool.query(query, [yearMonth]);
      res.json({ success: true, data: result.rows });
    } else {
      // 按日统计
      const targetDate = date || new Date().toISOString().split('T')[0];
      query = `
        SELECT 
          COUNT(*) as order_count,
          SUM(amount) as total_amount
        FROM orders
        WHERE status IN ('已支付', '已完成', '配送中')
        AND DATE(order_time) = $1
      `;
      const result = await pool.query(query, [targetDate]);
      res.json({ success: true, data: result.rows[0] || { order_count: 0, total_amount: 0 } });
    }
  } catch (error) {
    console.error('获取订单统计错误:', error);
    res.status(500).json({ success: false, message: '服务器错误' });
  }
});

// 获取单个订单
router.get('/orders/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('SELECT * FROM orders WHERE id = $1', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: '订单不存在' });
    }
    
    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error('获取订单错误:', error);
    res.status(500).json({ success: false, message: '服务器错误' });
  }
});

// 创建订单
router.post('/orders', async (req, res) => {
  try {
    const { order_number, customer_name, cashier, products, order_time, amount, status } = req.body;
    
    if (!order_number || !customer_name || !cashier || !products || amount === undefined) {
      return res.status(400).json({ success: false, message: '必填字段不能为空' });
    }

    // 检查订单号是否已存在
    const checkResult = await pool.query(
      'SELECT id FROM orders WHERE order_number = $1',
      [order_number]
    );

    if (checkResult.rows.length > 0) {
      return res.status(400).json({ success: false, message: '订单号已存在' });
    }

    const result = await pool.query(
      `INSERT INTO orders (order_number, customer_name, cashier, products, order_time, amount, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [order_number, customer_name, cashier, products, order_time || new Date().toISOString(), amount, status || '待支付']
    );

    res.json({ success: true, data: result.rows[0], message: '添加成功' });
  } catch (error) {
    console.error('创建订单错误:', error);
    res.status(500).json({ success: false, message: '服务器错误' });
  }
});

// 更新订单
router.put('/orders/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { order_number, customer_name, cashier, products, order_time, amount, status } = req.body;
    
    // 检查订单是否存在
    const checkResult = await pool.query('SELECT id FROM orders WHERE id = $1', [id]);
    if (checkResult.rows.length === 0) {
      return res.status(404).json({ success: false, message: '订单不存在' });
    }

    // 如果更新了订单号，检查新订单号是否已存在
    if (order_number) {
      const codeCheck = await pool.query(
        'SELECT id FROM orders WHERE order_number = $1 AND id != $2',
        [order_number, id]
      );
      if (codeCheck.rows.length > 0) {
        return res.status(400).json({ success: false, message: '订单号已存在' });
      }
    }

    const result = await pool.query(
      `UPDATE orders 
       SET order_number = COALESCE($1, order_number),
           customer_name = COALESCE($2, customer_name),
           cashier = COALESCE($3, cashier),
           products = COALESCE($4, products),
           order_time = COALESCE($5, order_time),
           amount = COALESCE($6, amount),
           status = COALESCE($7, status),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $8
       RETURNING *`,
      [order_number, customer_name, cashier, products, order_time, amount, status, id]
    );

    res.json({ success: true, data: result.rows[0], message: '更新成功' });
  } catch (error) {
    console.error('更新订单错误:', error);
    res.status(500).json({ success: false, message: '服务器错误' });
  }
});

// 删除订单
router.delete('/orders/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await pool.query('DELETE FROM orders WHERE id = $1 RETURNING id', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: '订单不存在' });
    }
    
    res.json({ success: true, message: '删除成功' });
  } catch (error) {
    console.error('删除订单错误:', error);
    res.status(500).json({ success: false, message: '服务器错误' });
  }
});

export default router;
