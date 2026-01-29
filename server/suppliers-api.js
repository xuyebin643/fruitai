import express from 'express';
import pool from './db.js';

const router = express.Router();

// 初始化示例数据接口
router.post('/suppliers/init-sample', async (req, res) => {
  try {
    const checkResult = await pool.query('SELECT COUNT(*) FROM suppliers');
    if (parseInt(checkResult.rows[0].count) > 0) {
      return res.json({ success: false, message: '数据已存在，无需重复初始化' });
    }

    const sampleSuppliers = [
      { supplier_code: 'SUP001', supplier_name: '绿源果业有限公司', supplier_type: '水果种植', contact_person: '张经理', contact_phone: '13800138001', status: '合作中', cooperation_date: '2023-01-15' },
      { supplier_code: 'SUP002', supplier_name: '冷链物流运输公司', supplier_type: '冷链物流', contact_person: '李总', contact_phone: '13800138002', status: '合作中', cooperation_date: '2023-02-20' },
      { supplier_code: 'SUP003', supplier_name: '精美包装材料厂', supplier_type: '包装材料', contact_person: '王主任', contact_phone: '13800138003', status: '合作中', cooperation_date: '2023-03-10' },
      { supplier_code: 'SUP004', supplier_name: '阳光果园', supplier_type: '水果种植', contact_person: '赵老板', contact_phone: '13800138004', status: '合作中', cooperation_date: '2023-04-05' },
      { supplier_code: 'SUP005', supplier_name: '速达冷链', supplier_type: '冷链物流', contact_person: '孙经理', contact_phone: '13800138005', status: '暂停合作', cooperation_date: '2023-01-20' },
      { supplier_code: 'SUP006', supplier_name: '丰收农业合作社', supplier_type: '水果种植', contact_person: '周社长', contact_phone: '13800138006', status: '合作中', cooperation_date: '2023-05-12' },
      { supplier_code: 'SUP007', supplier_name: '环保包装制品', supplier_type: '包装材料', contact_person: '吴经理', contact_phone: '13800138007', status: '合作中', cooperation_date: '2023-06-01' },
      { supplier_code: 'SUP008', supplier_name: '新鲜直达物流', supplier_type: '冷链物流', contact_person: '郑总', contact_phone: '13800138008', status: '合作中', cooperation_date: '2023-07-15' },
      { supplier_code: 'SUP009', supplier_name: '果园世家', supplier_type: '水果种植', contact_person: '钱老板', contact_phone: '13800138009', status: '暂停合作', cooperation_date: '2022-12-10' },
      { supplier_code: 'SUP010', supplier_name: '专业包装设计', supplier_type: '包装材料', contact_person: '陈设计师', contact_phone: '13800138010', status: '合作中', cooperation_date: '2023-08-20' }
    ];

    for (const supplier of sampleSuppliers) {
      await pool.query(
        `INSERT INTO suppliers (supplier_code, supplier_name, supplier_type, contact_person, contact_phone, status, cooperation_date)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [supplier.supplier_code, supplier.supplier_name, supplier.supplier_type, supplier.contact_person, supplier.contact_phone, supplier.status, supplier.cooperation_date]
      );
    }

    res.json({ success: true, message: '示例供应商数据初始化成功' });
  } catch (error) {
    console.error('初始化示例供应商数据错误:', error);
    res.status(500).json({ success: false, message: '服务器错误' });
  }
});

// 获取所有供应商（支持搜索和排序）
router.get('/suppliers', async (req, res) => {
  try {
    const { search, sortBy, sortOrder } = req.query;
    
    let query = 'SELECT * FROM suppliers WHERE 1=1';
    const params = [];
    let paramIndex = 1;

    // 搜索功能
    if (search) {
      query += ` AND (supplier_name ILIKE $${paramIndex} OR supplier_code ILIKE $${paramIndex} OR contact_person ILIKE $${paramIndex})`;
      params.push(`%${search}%`);
      paramIndex++;
    }

    // 排序功能
    const validSortFields = ['supplier_code', 'cooperation_date'];
    if (sortBy && validSortFields.includes(sortBy)) {
      const order = sortOrder === 'desc' ? 'DESC' : 'ASC';
      query += ` ORDER BY ${sortBy} ${order}`;
    } else {
      query += ' ORDER BY id DESC';
    }

    const result = await pool.query(query, params);
    res.json({ success: true, data: result.rows });
  } catch (error) {
    console.error('获取供应商列表错误:', error);
    res.status(500).json({ success: false, message: '服务器错误' });
  }
});

// 获取单个供应商
router.get('/suppliers/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('SELECT * FROM suppliers WHERE id = $1', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: '供应商不存在' });
    }
    
    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error('获取供应商错误:', error);
    res.status(500).json({ success: false, message: '服务器错误' });
  }
});

// 创建供应商
router.post('/suppliers', async (req, res) => {
  try {
    const { supplier_code, supplier_name, supplier_type, contact_person, contact_phone, status, cooperation_date } = req.body;
    
    if (!supplier_code || !supplier_name || !supplier_type || !contact_person || !contact_phone) {
      return res.status(400).json({ success: false, message: '必填字段不能为空' });
    }

    // 检查编号是否已存在
    const checkResult = await pool.query(
      'SELECT id FROM suppliers WHERE supplier_code = $1',
      [supplier_code]
    );

    if (checkResult.rows.length > 0) {
      return res.status(400).json({ success: false, message: '供应商编号已存在' });
    }

    const result = await pool.query(
      `INSERT INTO suppliers (supplier_code, supplier_name, supplier_type, contact_person, contact_phone, status, cooperation_date)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [supplier_code, supplier_name, supplier_type, contact_person, contact_phone, status || '合作中', cooperation_date || new Date().toISOString().split('T')[0]]
    );

    res.json({ success: true, data: result.rows[0], message: '添加成功' });
  } catch (error) {
    console.error('创建供应商错误:', error);
    res.status(500).json({ success: false, message: '服务器错误' });
  }
});

// 更新供应商
router.put('/suppliers/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { supplier_code, supplier_name, supplier_type, contact_person, contact_phone, status, cooperation_date } = req.body;
    
    // 检查供应商是否存在
    const checkResult = await pool.query('SELECT id FROM suppliers WHERE id = $1', [id]);
    if (checkResult.rows.length === 0) {
      return res.status(404).json({ success: false, message: '供应商不存在' });
    }

    // 如果更新了编号，检查新编号是否已存在
    if (supplier_code) {
      const codeCheck = await pool.query(
        'SELECT id FROM suppliers WHERE supplier_code = $1 AND id != $2',
        [supplier_code, id]
      );
      if (codeCheck.rows.length > 0) {
        return res.status(400).json({ success: false, message: '供应商编号已存在' });
      }
    }

    const result = await pool.query(
      `UPDATE suppliers 
       SET supplier_code = COALESCE($1, supplier_code),
           supplier_name = COALESCE($2, supplier_name),
           supplier_type = COALESCE($3, supplier_type),
           contact_person = COALESCE($4, contact_person),
           contact_phone = COALESCE($5, contact_phone),
           status = COALESCE($6, status),
           cooperation_date = COALESCE($7, cooperation_date),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $8
       RETURNING *`,
      [supplier_code, supplier_name, supplier_type, contact_person, contact_phone, status, cooperation_date, id]
    );

    res.json({ success: true, data: result.rows[0], message: '更新成功' });
  } catch (error) {
    console.error('更新供应商错误:', error);
    res.status(500).json({ success: false, message: '服务器错误' });
  }
});

// 删除供应商
router.delete('/suppliers/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await pool.query('DELETE FROM suppliers WHERE id = $1 RETURNING id', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: '供应商不存在' });
    }
    
    res.json({ success: true, message: '删除成功' });
  } catch (error) {
    console.error('删除供应商错误:', error);
    res.status(500).json({ success: false, message: '服务器错误' });
  }
});

export default router;
