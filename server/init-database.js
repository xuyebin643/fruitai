import pg from 'pg';
import dotenv from 'dotenv';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

dotenv.config();

const { Pool } = pg;
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// 连接到默认的postgres数据库来创建新数据库
const adminPool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT) || 5432,
  database: 'postgres', // 连接到默认数据库
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || '123456',
});

const dbName = process.env.DB_NAME || 'fruitai_db';

async function initDatabase() {
  try {
    console.log('正在创建数据库...');
    
    // 检查数据库是否存在
    const checkDb = await adminPool.query(
      `SELECT 1 FROM pg_database WHERE datname = $1`,
      [dbName]
    );

    if (checkDb.rows.length === 0) {
      // 创建数据库
      await adminPool.query(`CREATE DATABASE ${dbName}`);
      console.log(`数据库 ${dbName} 创建成功`);
    } else {
      console.log(`数据库 ${dbName} 已存在`);
    }

    // 关闭管理连接
    await adminPool.end();

    // 连接到新创建的数据库
    const pool = new Pool({
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT) || 5432,
      database: dbName,
      user: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || '123456',
    });

    console.log('正在创建数据表...');
    
    // 读取并执行SQL文件
    const sql = readFileSync(`${__dirname}/init-db.sql`, 'utf-8');
    await pool.query(sql);
    
    console.log('数据表创建成功');
    
    await pool.end();
    console.log('数据库初始化完成！');
    process.exit(0);
  } catch (error) {
    console.error('数据库初始化失败:', error.message);
    process.exit(1);
  }
}

initDatabase();
