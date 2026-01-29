import express from 'express';
import pool from './db.js';

const router = express.Router();

// 初始化示例数据接口
router.post('/complaints/init-sample', async (req, res) => {
  try {
    const checkResult = await pool.query('SELECT COUNT(*) FROM complaints');
    if (parseInt(checkResult.rows[0].count) > 0) {
      return res.json({ success: false, message: '数据已存在，无需重复初始化' });
    }

    const sampleComplaints = [
      { complaint_number: 'COM001', order_number: 'ORD001', buyer_name: '张三', product_name: '红富士苹果', complaint_type: '质量问题', complaint_time: '2024-01-15 11:00:00', complaint_content: '收到的苹果有部分已经腐烂，质量不符合预期', contact_phone: '13800138001', status: '已处理' },
      { complaint_number: 'COM002', order_number: 'ORD002', buyer_name: '李四', product_name: '脐橙', complaint_type: '配送问题', complaint_time: '2024-01-16 15:30:00', complaint_content: '配送时间延迟，商品送达时已经不新鲜', contact_phone: '13800138002', status: '处理中' },
      { complaint_number: 'COM003', order_number: 'ORD003', buyer_name: '王五', product_name: '巨峰葡萄', complaint_type: '数量不符', complaint_time: '2024-01-17 10:20:00', complaint_content: '订单显示2斤，实际只收到1.5斤，数量不足', contact_phone: '13800138003', status: '待处理' },
      { complaint_number: 'COM004', order_number: 'ORD004', buyer_name: '赵六', product_name: '水蜜桃', complaint_type: '质量问题', complaint_time: '2024-01-18 14:15:00', complaint_content: '水蜜桃太硬，不够成熟，口感很差', contact_phone: '13800138004', status: '已处理' },
      { complaint_number: 'COM005', order_number: 'ORD005', buyer_name: '钱七', product_name: '火龙果', complaint_type: '包装问题', complaint_time: '2024-01-19 09:45:00', complaint_content: '包装破损，商品在运输过程中受损', contact_phone: '13800138005', status: '处理中' },
      { complaint_number: 'COM006', order_number: 'ORD006', buyer_name: '孙八', product_name: '红富士苹果', complaint_type: '服务态度', complaint_time: '2024-01-20 16:30:00', complaint_content: '客服态度不好，解决问题不及时', contact_phone: '13800138006', status: '待处理' },
      { complaint_number: 'COM007', order_number: 'ORD007', buyer_name: '周九', product_name: '草莓', complaint_type: '质量问题', complaint_time: '2024-01-21 11:20:00', complaint_content: '草莓不新鲜，有部分已经发霉', contact_phone: '13800138007', status: '已处理' },
      { complaint_number: 'COM008', order_number: 'ORD008', buyer_name: '吴十', product_name: '巨峰葡萄', complaint_type: '配送问题', complaint_time: '2024-01-22 13:10:00', complaint_content: '配送地址错误，导致商品送错地方', contact_phone: '13800138008', status: '处理中' },
      { complaint_number: 'COM009', order_number: 'ORD009', buyer_name: '郑一', product_name: '猕猴桃', complaint_type: '数量不符', complaint_time: '2024-01-23 10:00:00', complaint_content: '订单数量与收到的不一致，少了一盒', contact_phone: '13800138009', status: '待处理' },
      { complaint_number: 'COM010', order_number: 'ORD010', buyer_name: '王二', product_name: '香蕉', complaint_type: '质量问题', complaint_time: '2024-01-24 15:45:00', complaint_content: '香蕉太生，无法食用，需要退货', contact_phone: '13800138010', status: '已处理' }
    ];

    for (const complaint of sampleComplaints) {
      await pool.query(
        `INSERT INTO complaints (complaint_number, order_number, buyer_name, product_name, complaint_type, complaint_time, complaint_content, contact_phone, status)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
        [complaint.complaint_number, complaint.order_number, complaint.buyer_name, complaint.product_name, complaint.complaint_type, complaint.complaint_time, complaint.complaint_content, complaint.contact_phone, complaint.status]
      );
    }

    res.json({ success: true, message: '示例投诉数据初始化成功' });
  } catch (error) {
    console.error('初始化示例投诉数据错误:', error);
    res.status(500).json({ success: false, message: '服务器错误' });
  }
});

// 获取所有投诉（支持搜索和排序）
router.get('/complaints', async (req, res) => {
  try {
    const { search, sortBy, sortOrder } = req.query;
    
    let query = 'SELECT * FROM complaints WHERE 1=1';
    const params = [];
    let paramIndex = 1;

    // 搜索功能
    if (search) {
      query += ` AND (complaint_number ILIKE $${paramIndex} OR buyer_name ILIKE $${paramIndex} OR DATE(complaint_time)::text ILIKE $${paramIndex})`;
      params.push(`%${search}%`);
      paramIndex++;
    }

    // 排序功能
    const validSortFields = ['order_number'];
    if (sortBy && validSortFields.includes(sortBy)) {
      const order = sortOrder === 'desc' ? 'DESC' : 'ASC';
      query += ` ORDER BY ${sortBy} ${order}`;
    } else {
      query += ' ORDER BY id DESC';
    }

    const result = await pool.query(query, params);
    res.json({ success: true, data: result.rows });
  } catch (error) {
    console.error('获取投诉列表错误:', error);
    res.status(500).json({ success: false, message: '服务器错误' });
  }
});

// 获取单个投诉
router.get('/complaints/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('SELECT * FROM complaints WHERE id = $1', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: '投诉不存在' });
    }
    
    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error('获取投诉错误:', error);
    res.status(500).json({ success: false, message: '服务器错误' });
  }
});

// 创建投诉
router.post('/complaints', async (req, res) => {
  try {
    const { complaint_number, order_number, buyer_name, product_name, complaint_type, complaint_time, complaint_content, contact_phone, status } = req.body;
    
    if (!complaint_number || !order_number || !buyer_name || !product_name || !complaint_type || !complaint_content || !contact_phone) {
      return res.status(400).json({ success: false, message: '必填字段不能为空' });
    }

    // 检查投诉编号是否已存在
    const checkResult = await pool.query(
      'SELECT id FROM complaints WHERE complaint_number = $1',
      [complaint_number]
    );

    if (checkResult.rows.length > 0) {
      return res.status(400).json({ success: false, message: '投诉编号已存在' });
    }

    const result = await pool.query(
      `INSERT INTO complaints (complaint_number, order_number, buyer_name, product_name, complaint_type, complaint_time, complaint_content, contact_phone, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [complaint_number, order_number, buyer_name, product_name, complaint_type, complaint_time || new Date().toISOString(), complaint_content, contact_phone, status || '待处理']
    );

    res.json({ success: true, data: result.rows[0], message: '添加成功' });
  } catch (error) {
    console.error('创建投诉错误:', error);
    res.status(500).json({ success: false, message: '服务器错误' });
  }
});

// 更新投诉
router.put('/complaints/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { complaint_number, order_number, buyer_name, product_name, complaint_type, complaint_time, complaint_content, contact_phone, status } = req.body;
    
    // 检查投诉是否存在
    const checkResult = await pool.query('SELECT id FROM complaints WHERE id = $1', [id]);
    if (checkResult.rows.length === 0) {
      return res.status(404).json({ success: false, message: '投诉不存在' });
    }

    // 如果更新了投诉编号，检查新编号是否已存在
    if (complaint_number) {
      const codeCheck = await pool.query(
        'SELECT id FROM complaints WHERE complaint_number = $1 AND id != $2',
        [complaint_number, id]
      );
      if (codeCheck.rows.length > 0) {
        return res.status(400).json({ success: false, message: '投诉编号已存在' });
      }
    }

    const result = await pool.query(
      `UPDATE complaints 
       SET complaint_number = COALESCE($1, complaint_number),
           order_number = COALESCE($2, order_number),
           buyer_name = COALESCE($3, buyer_name),
           product_name = COALESCE($4, product_name),
           complaint_type = COALESCE($5, complaint_type),
           complaint_time = COALESCE($6, complaint_time),
           complaint_content = COALESCE($7, complaint_content),
           contact_phone = COALESCE($8, contact_phone),
           status = COALESCE($9, status),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $10
       RETURNING *`,
      [complaint_number, order_number, buyer_name, product_name, complaint_type, complaint_time, complaint_content, contact_phone, status, id]
    );

    res.json({ success: true, data: result.rows[0], message: '更新成功' });
  } catch (error) {
    console.error('更新投诉错误:', error);
    res.status(500).json({ success: false, message: '服务器错误' });
  }
});

// 删除投诉
router.delete('/complaints/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await pool.query('DELETE FROM complaints WHERE id = $1 RETURNING id', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: '投诉不存在' });
    }
    
    res.json({ success: true, message: '删除成功' });
  } catch (error) {
    console.error('删除投诉错误:', error);
    res.status(500).json({ success: false, message: '服务器错误' });
  }
});

export default router;
