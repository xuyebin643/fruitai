import express from 'express';
import cors from 'cors';
import bcrypt from 'bcrypt';
import pool from './db.js';
import fruitsRouter from './fruits-api.js';
import suppliersRouter from './suppliers-api.js';
import ordersRouter from './orders-api.js';
import complaintsRouter from './complaints-api.js';
import profileRouter from './profile-api.js';
import statisticsRouter from './statistics-api.js';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import { readFileSync } from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

// 水果管理API路由
app.use('/api', fruitsRouter);
// 供应商管理API路由
app.use('/api', suppliersRouter);
// 订单管理API路由
app.use('/api', ordersRouter);
// 投诉管理API路由
app.use('/api', complaintsRouter);
// 个人信息API路由
app.use('/api', profileRouter);
// 统计API路由
app.use('/api', statisticsRouter);

// 初始化数据库表
async function initDatabase() {
  try {
    const sql = readFileSync(`${__dirname}/init-db.sql`, 'utf-8');
    await pool.query(sql);
    console.log('数据库表初始化成功');
    
    // 自动导入示例数据
    await seedFruits();
    await seedSuppliers();
    await seedOrders();
    await seedComplaints();
  } catch (error) {
    console.error('数据库初始化错误:', error.message);
  }
}

// 自动导入示例水果数据
async function seedFruits() {
  try {
    const checkResult = await pool.query('SELECT COUNT(*) FROM fruits');
    if (parseInt(checkResult.rows[0].count) > 0) {
      console.log('水果数据已存在，跳过自动导入');
      return;
    }

    console.log('开始自动导入示例水果数据...');
    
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

    console.log('示例水果数据自动导入成功！');
  } catch (error) {
    console.error('自动导入水果数据失败:', error.message);
  }
}

// 自动导入示例供应商数据
async function seedSuppliers() {
  try {
    const checkResult = await pool.query('SELECT COUNT(*) FROM suppliers');
    if (parseInt(checkResult.rows[0].count) > 0) {
      console.log('供应商数据已存在，跳过自动导入');
      return;
    }

    console.log('开始自动导入示例供应商数据...');
    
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

    console.log('示例供应商数据自动导入成功！');
  } catch (error) {
    console.error('自动导入供应商数据失败:', error.message);
  }
}

// 自动导入示例订单数据
async function seedOrders() {
  try {
    const checkResult = await pool.query('SELECT COUNT(*) FROM orders');
    if (parseInt(checkResult.rows[0].count) > 0) {
      console.log('订单数据已存在，跳过自动导入');
      return;
    }

    console.log('开始自动导入示例订单数据...');
    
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

    console.log('示例订单数据自动导入成功！');
  } catch (error) {
    console.error('自动导入订单数据失败:', error.message);
  }
}

// 自动导入示例投诉数据
async function seedComplaints() {
  try {
    const checkResult = await pool.query('SELECT COUNT(*) FROM complaints');
    if (parseInt(checkResult.rows[0].count) > 0) {
      console.log('投诉数据已存在，跳过自动导入');
      return;
    }

    console.log('开始自动导入示例投诉数据...');
    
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

    console.log('示例投诉数据自动导入成功！');
  } catch (error) {
    console.error('自动导入投诉数据失败:', error.message);
  }
}

// 登录接口
app.post('/api/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    
    if (!username || !password) {
      return res.status(400).json({ success: false, message: '账号和密码不能为空' });
    }

    const result = await pool.query(
      'SELECT id, username, password_hash FROM users WHERE username = $1',
      [username]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ success: false, message: '账号或密码错误' });
    }

    const user = result.rows[0];
    const isValid = await bcrypt.compare(password, user.password_hash);

    if (!isValid) {
      return res.status(401).json({ success: false, message: '账号或密码错误' });
    }

    res.json({ success: true, message: '登录成功', user: { id: user.id, username: user.username } });
  } catch (error) {
    console.error('登录错误:', error);
    res.status(500).json({ success: false, message: '服务器错误' });
  }
});

// 注册接口
app.post('/api/register', async (req, res) => {
  try {
    const { username, password } = req.body;
    
    if (!username || !password) {
      return res.status(400).json({ success: false, message: '账号和密码不能为空' });
    }

    if (password.length < 6) {
      return res.status(400).json({ success: false, message: '密码长度至少6位' });
    }

    // 检查用户名是否已存在
    const checkResult = await pool.query(
      'SELECT id FROM users WHERE username = $1',
      [username]
    );

    if (checkResult.rows.length > 0) {
      return res.status(400).json({ success: false, message: '用户名已存在' });
    }

    // 哈希密码
    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(password, saltRounds);

    // 插入用户
    const result = await pool.query(
      'INSERT INTO users (username, password_hash) VALUES ($1, $2) RETURNING id, username',
      [username, passwordHash]
    );

    res.json({ success: true, message: '注册成功', user: result.rows[0] });
  } catch (error) {
    console.error('注册错误:', error);
    res.status(500).json({ success: false, message: '服务器错误' });
  }
});

// 忘记密码接口（重置密码）
app.post('/api/forgot-password', async (req, res) => {
  try {
    const { username, newPassword } = req.body;
    
    if (!username || !newPassword) {
      return res.status(400).json({ success: false, message: '账号和新密码不能为空' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ success: false, message: '密码长度至少6位' });
    }

    // 检查用户是否存在
    const checkResult = await pool.query(
      'SELECT id FROM users WHERE username = $1',
      [username]
    );

    if (checkResult.rows.length === 0) {
      return res.status(404).json({ success: false, message: '用户不存在' });
    }

    // 哈希新密码
    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(newPassword, saltRounds);

    // 更新密码
    await pool.query(
      'UPDATE users SET password_hash = $1, updated_at = CURRENT_TIMESTAMP WHERE username = $2',
      [passwordHash, username]
    );

    res.json({ success: true, message: '密码重置成功' });
  } catch (error) {
    console.error('重置密码错误:', error);
    res.status(500).json({ success: false, message: '服务器错误' });
  }
});

app.listen(PORT, async () => {
  console.log(`服务器运行在 http://localhost:${PORT}`);
  await initDatabase();
});
