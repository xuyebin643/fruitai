import express from 'express';
import pool from './db.js';

const router = express.Router();

// 获取库存统计（用于柱状图）
router.get('/statistics/inventory', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT fruit_name, inventory 
       FROM fruits 
       WHERE status = '在售'
       ORDER BY inventory DESC
       LIMIT 8`
    );
    
    res.json({ success: true, data: result.rows });
  } catch (error) {
    console.error('获取库存统计错误:', error);
    res.status(500).json({ success: false, message: '服务器错误' });
  }
});

// 获取品类占比（用于环状图）
router.get('/statistics/category', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT category, COUNT(*) as count, SUM(inventory) as total_inventory
       FROM fruits
       WHERE status = '在售'
       GROUP BY category
       ORDER BY count DESC`
    );
    
    res.json({ success: true, data: result.rows });
  } catch (error) {
    console.error('获取品类统计错误:', error);
    res.status(500).json({ success: false, message: '服务器错误' });
  }
});

// 获取销售趋势（基于上架日期和库存变化模拟）
router.get('/statistics/sales-trend', async (req, res) => {
  try {
    // 获取1-6月的数据，基于上架日期和库存来模拟销售趋势
    const result = await pool.query(
      `SELECT 
        fruit_name,
        category,
        listed_date,
        inventory,
        price,
        EXTRACT(MONTH FROM listed_date) as month
       FROM fruits
       WHERE status = '在售'
       AND EXTRACT(MONTH FROM listed_date) BETWEEN 1 AND 6
       ORDER BY fruit_name, month`
    );
    
    // 按水果名称分组，生成1-6月的数据
    const fruitsMap = {};
    result.rows.forEach(row => {
      if (!fruitsMap[row.fruit_name]) {
        fruitsMap[row.fruit_name] = {
          name: row.fruit_name,
          category: row.category,
          data: [0, 0, 0, 0, 0, 0]
        };
      }
      const monthIndex = parseInt(row.month) - 1;
      // 基于库存和价格计算模拟销量（吨）
      fruitsMap[row.fruit_name].data[monthIndex] = Math.round((row.inventory * row.price) / 100);
    });
    
    // 选择前5种水果
    const topFruits = Object.values(fruitsMap).slice(0, 5);
    
    res.json({ success: true, data: topFruits });
  } catch (error) {
    console.error('获取销售趋势错误:', error);
    res.status(500).json({ success: false, message: '服务器错误' });
  }
});

// 获取商品分析（用于玫瑰图）
router.get('/statistics/product-analysis', async (req, res) => {
  try {
    // 基于实际数据计算各项指标
    const result = await pool.query(
      `SELECT 
        COUNT(*) as total_count,
        AVG(price) as avg_price,
        SUM(CASE WHEN inventory < 10 THEN 1 ELSE 0 END) as low_inventory_count,
        SUM(inventory) as total_inventory,
        COUNT(CASE WHEN status = '在售' THEN 1 END) as active_count
       FROM fruits`
    );
    
    const stats = result.rows[0];
    
    // 计算各项得分（0-100分）
    const transportEfficiency = Math.min(100, Math.round((stats.active_count / stats.total_count) * 100));
    const customerRating = Math.min(100, Math.round((stats.avg_price / 25) * 100));
    const freshness = Math.min(100, Math.round((1 - stats.low_inventory_count / stats.total_count) * 100));
    const sales = Math.min(100, Math.round((stats.total_inventory / 1000) * 10));
    
    const data = [
      { value: transportEfficiency, name: '运输效率' },
      { value: customerRating, name: '客户评分' },
      { value: freshness, name: '保鲜度' },
      { value: sales, name: '销量' }
    ];
    
    res.json({ success: true, data });
  } catch (error) {
    console.error('获取商品分析错误:', error);
    res.status(500).json({ success: false, message: '服务器错误' });
  }
});

export default router;
