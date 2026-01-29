import express from 'express';
import pool from './db.js';

const router = express.Router();

// 初始化示例数据接口
router.post('/fruits/init-sample', async (req, res) => {
  try {
    // 检查是否已有数据
    const checkResult = await pool.query('SELECT COUNT(*) FROM fruits');
    if (parseInt(checkResult.rows[0].count) > 0) {
      return res.json({ success: false, message: '数据已存在，无需重复初始化' });
    }

    const sampleFruits = [
      { fruit_code: 'FR001', fruit_name: '红富士苹果', category: '苹果类', price: 12.50, status: '在售', description: '新鲜红富士苹果，口感脆甜，营养丰富', inventory: 150, listed_date: '2024-01-15' },
      { fruit_code: 'FR002', fruit_name: '香蕉', category: '其他', price: 8.80, status: '在售', description: '进口香蕉，香甜软糯', inventory: 8, listed_date: '2024-01-20' },
      { fruit_code: 'FR003', fruit_name: '脐橙', category: '柑橘类', price: 15.00, status: '在售', description: '赣南脐橙，汁多味甜', inventory: 200, listed_date: '2024-02-01' },
      { fruit_code: 'FR004', fruit_name: '巨峰葡萄', category: '浆果类', price: 18.00, status: '在售', description: '优质巨峰葡萄，颗粒饱满', inventory: 5, listed_date: '2024-02-10' },
      { fruit_code: 'FR005', fruit_name: '水蜜桃', category: '核果类', price: 16.50, status: '在售', description: '新鲜水蜜桃，香甜多汁', inventory: 80, listed_date: '2024-02-15' },
      { fruit_code: 'FR006', fruit_name: '西瓜', category: '瓜类', price: 6.80, status: '在售', description: '沙瓤西瓜，清甜解渴', inventory: 120, listed_date: '2024-03-01' },
      { fruit_code: 'FR007', fruit_name: '草莓', category: '浆果类', price: 25.00, status: '在售', description: '新鲜草莓，酸甜可口', inventory: 3, listed_date: '2024-03-10' },
      { fruit_code: 'FR008', fruit_name: '芒果', category: '核果类', price: 22.00, status: '下架', description: '进口芒果，香味浓郁', inventory: 0, listed_date: '2024-01-05' },
      { fruit_code: 'FR009', fruit_name: '猕猴桃', category: '其他', price: 20.00, status: '在售', description: '新西兰猕猴桃，维C丰富', inventory: 60, listed_date: '2024-02-20' },
      { fruit_code: 'FR010', fruit_name: '火龙果', category: '其他', price: 14.50, status: '在售', description: '红心火龙果，营养丰富', inventory: 90, listed_date: '2024-03-05' }
    ];

    for (const fruit of sampleFruits) {
      await pool.query(
        `INSERT INTO fruits (fruit_code, fruit_name, category, price, status, description, inventory, listed_date)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [fruit.fruit_code, fruit.fruit_name, fruit.category, fruit.price, fruit.status, fruit.description, fruit.inventory, fruit.listed_date]
      );
    }

    res.json({ success: true, message: '示例数据初始化成功' });
  } catch (error) {
    console.error('初始化示例数据错误:', error);
    res.status(500).json({ success: false, message: '服务器错误' });
  }
});

// 获取所有水果（支持搜索和排序）
router.get('/fruits', async (req, res) => {
  try {
    const { search, sortBy, sortOrder } = req.query;
    
    let query = 'SELECT * FROM fruits WHERE 1=1';
    const params = [];
    let paramIndex = 1;

    // 搜索功能
    if (search) {
      query += ` AND (fruit_name ILIKE $${paramIndex} OR fruit_code ILIKE $${paramIndex} OR category ILIKE $${paramIndex})`;
      params.push(`%${search}%`);
      paramIndex++;
    }

    // 排序功能
    const validSortFields = ['fruit_code', 'price', 'inventory', 'listed_date'];
    if (sortBy && validSortFields.includes(sortBy)) {
      const order = sortOrder === 'desc' ? 'DESC' : 'ASC';
      query += ` ORDER BY ${sortBy} ${order}`;
    } else {
      query += ' ORDER BY id DESC';
    }

    const result = await pool.query(query, params);
    res.json({ success: true, data: result.rows });
  } catch (error) {
    console.error('获取水果列表错误:', error);
    res.status(500).json({ success: false, message: '服务器错误' });
  }
});

// 获取单个水果
router.get('/fruits/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('SELECT * FROM fruits WHERE id = $1', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: '水果不存在' });
    }
    
    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error('获取水果错误:', error);
    res.status(500).json({ success: false, message: '服务器错误' });
  }
});

// 创建水果
router.post('/fruits', async (req, res) => {
  try {
    const { fruit_code, fruit_name, category, price, status, description, inventory, listed_date } = req.body;
    
    if (!fruit_code || !fruit_name || !category || price === undefined) {
      return res.status(400).json({ success: false, message: '必填字段不能为空' });
    }

    // 检查编号是否已存在
    const checkResult = await pool.query(
      'SELECT id FROM fruits WHERE fruit_code = $1',
      [fruit_code]
    );

    if (checkResult.rows.length > 0) {
      return res.status(400).json({ success: false, message: '水果编号已存在' });
    }

    const result = await pool.query(
      `INSERT INTO fruits (fruit_code, fruit_name, category, price, status, description, inventory, listed_date)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [fruit_code, fruit_name, category, price, status || '在售', description || '', inventory || 0, listed_date || new Date().toISOString().split('T')[0]]
    );

    res.json({ success: true, data: result.rows[0], message: '添加成功' });
  } catch (error) {
    console.error('创建水果错误:', error);
    res.status(500).json({ success: false, message: '服务器错误' });
  }
});

// 更新水果
router.put('/fruits/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { fruit_code, fruit_name, category, price, status, description, inventory, listed_date } = req.body;
    
    // 检查水果是否存在
    const checkResult = await pool.query('SELECT id FROM fruits WHERE id = $1', [id]);
    if (checkResult.rows.length === 0) {
      return res.status(404).json({ success: false, message: '水果不存在' });
    }

    // 如果更新了编号，检查新编号是否已存在
    if (fruit_code) {
      const codeCheck = await pool.query(
        'SELECT id FROM fruits WHERE fruit_code = $1 AND id != $2',
        [fruit_code, id]
      );
      if (codeCheck.rows.length > 0) {
        return res.status(400).json({ success: false, message: '水果编号已存在' });
      }
    }

    const result = await pool.query(
      `UPDATE fruits 
       SET fruit_code = COALESCE($1, fruit_code),
           fruit_name = COALESCE($2, fruit_name),
           category = COALESCE($3, category),
           price = COALESCE($4, price),
           status = COALESCE($5, status),
           description = COALESCE($6, description),
           inventory = COALESCE($7, inventory),
           listed_date = COALESCE($8, listed_date),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $9
       RETURNING *`,
      [fruit_code, fruit_name, category, price, status, description, inventory, listed_date, id]
    );

    res.json({ success: true, data: result.rows[0], message: '更新成功' });
  } catch (error) {
    console.error('更新水果错误:', error);
    res.status(500).json({ success: false, message: '服务器错误' });
  }
});

// 删除水果
router.delete('/fruits/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await pool.query('DELETE FROM fruits WHERE id = $1 RETURNING id', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: '水果不存在' });
    }
    
    res.json({ success: true, message: '删除成功' });
  } catch (error) {
    console.error('删除水果错误:', error);
    res.status(500).json({ success: false, message: '服务器错误' });
  }
});

export default router;
