import pool from './db.js';
import dotenv from 'dotenv';

dotenv.config();

const sampleFruits = [
  {
    fruit_code: 'FR001',
    fruit_name: '红富士苹果',
    category: '苹果类',
    price: 12.50,
    status: '在售',
    description: '新鲜红富士苹果，口感脆甜，营养丰富',
    inventory: 150,
    listed_date: '2024-01-15'
  },
  {
    fruit_code: 'FR002',
    fruit_name: '香蕉',
    category: '其他',
    price: 8.80,
    status: '在售',
    description: '进口香蕉，香甜软糯',
    inventory: 8,
    listed_date: '2024-01-20'
  },
  {
    fruit_code: 'FR003',
    fruit_name: '脐橙',
    category: '柑橘类',
    price: 15.00,
    status: '在售',
    description: '赣南脐橙，汁多味甜',
    inventory: 200,
    listed_date: '2024-02-01'
  },
  {
    fruit_code: 'FR004',
    fruit_name: '巨峰葡萄',
    category: '浆果类',
    price: 18.00,
    status: '在售',
    description: '优质巨峰葡萄，颗粒饱满',
    inventory: 5,
    listed_date: '2024-02-10'
  },
  {
    fruit_code: 'FR005',
    fruit_name: '水蜜桃',
    category: '核果类',
    price: 16.50,
    status: '在售',
    description: '新鲜水蜜桃，香甜多汁',
    inventory: 80,
    listed_date: '2024-02-15'
  },
  {
    fruit_code: 'FR006',
    fruit_name: '西瓜',
    category: '瓜类',
    price: 6.80,
    status: '在售',
    description: '沙瓤西瓜，清甜解渴',
    inventory: 120,
    listed_date: '2024-03-01'
  },
  {
    fruit_code: 'FR007',
    fruit_name: '草莓',
    category: '浆果类',
    price: 25.00,
    status: '在售',
    description: '新鲜草莓，酸甜可口',
    inventory: 3,
    listed_date: '2024-03-10'
  },
  {
    fruit_code: 'FR008',
    fruit_name: '芒果',
    category: '核果类',
    price: 22.00,
    status: '下架',
    description: '进口芒果，香味浓郁',
    inventory: 0,
    listed_date: '2024-01-05'
  },
  {
    fruit_code: 'FR009',
    fruit_name: '猕猴桃',
    category: '其他',
    price: 20.00,
    status: '在售',
    description: '新西兰猕猴桃，维C丰富',
    inventory: 60,
    listed_date: '2024-02-20'
  },
  {
    fruit_code: 'FR010',
    fruit_name: '火龙果',
    category: '其他',
    price: 14.50,
    status: '在售',
    description: '红心火龙果，营养丰富',
    inventory: 90,
    listed_date: '2024-03-05'
  }
];

async function seedFruits() {
  try {
    // 检查是否已有数据
    const checkResult = await pool.query('SELECT COUNT(*) FROM fruits');
    if (parseInt(checkResult.rows[0].count) > 0) {
      console.log('水果数据已存在，跳过导入');
      return;
    }

    console.log('开始导入示例水果数据...');
    
    for (const fruit of sampleFruits) {
      await pool.query(
        `INSERT INTO fruits (fruit_code, fruit_name, category, price, status, description, inventory, listed_date)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [fruit.fruit_code, fruit.fruit_name, fruit.category, fruit.price, fruit.status, fruit.description, fruit.inventory, fruit.listed_date]
      );
    }

    console.log('示例水果数据导入成功！');
    process.exit(0);
  } catch (error) {
    console.error('导入水果数据失败:', error);
    process.exit(1);
  }
}

seedFruits();
