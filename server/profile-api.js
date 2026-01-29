import express from 'express';
import pool from './db.js';

const router = express.Router();

// 获取个人信息
router.get('/profile/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      'SELECT id, username, name, employee_number, position_level, valid_until, organization, service_hotline, avatar_url FROM users WHERE id = $1',
      [id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: '用户不存在' });
    }
    
    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error('获取个人信息错误:', error);
    res.status(500).json({ success: false, message: '服务器错误' });
  }
});

// 更新个人信息
router.put('/profile/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, employee_number, position_level, valid_until, organization, service_hotline, avatar_url } = req.body;
    
    // 检查用户是否存在
    const checkResult = await pool.query('SELECT id FROM users WHERE id = $1', [id]);
    if (checkResult.rows.length === 0) {
      return res.status(404).json({ success: false, message: '用户不存在' });
    }

    const result = await pool.query(
      `UPDATE users 
       SET name = COALESCE($1, name),
           employee_number = COALESCE($2, employee_number),
           position_level = COALESCE($3, position_level),
           valid_until = COALESCE($4, valid_until),
           organization = COALESCE($5, organization),
           service_hotline = COALESCE($6, service_hotline),
           avatar_url = COALESCE($7, avatar_url),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $8
       RETURNING id, username, name, employee_number, position_level, valid_until, organization, service_hotline, avatar_url`,
      [name, employee_number, position_level, valid_until, organization, service_hotline, avatar_url, id]
    );

    res.json({ success: true, data: result.rows[0], message: '更新成功' });
  } catch (error) {
    console.error('更新个人信息错误:', error);
    res.status(500).json({ success: false, message: '服务器错误' });
  }
});

export default router;
