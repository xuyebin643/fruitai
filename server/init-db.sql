-- 创建数据库（需要在PostgreSQL中手动执行）
-- CREATE DATABASE fruitai_db;

-- 创建用户表
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(50) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  name VARCHAR(100),
  employee_number VARCHAR(50),
  position_level VARCHAR(50),
  valid_until DATE,
  organization VARCHAR(100),
  service_hotline VARCHAR(20),
  avatar_url TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_username ON users(username);

-- 创建水果信息表
CREATE TABLE IF NOT EXISTS fruits (
  id SERIAL PRIMARY KEY,
  fruit_code VARCHAR(50) UNIQUE NOT NULL,
  fruit_name VARCHAR(100) NOT NULL,
  category VARCHAR(50) NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  status VARCHAR(20) DEFAULT '在售',
  description TEXT,
  inventory INTEGER DEFAULT 0,
  listed_date DATE DEFAULT CURRENT_DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 创建水果表索引
CREATE INDEX IF NOT EXISTS idx_fruit_code ON fruits(fruit_code);
CREATE INDEX IF NOT EXISTS idx_fruit_name ON fruits(fruit_name);
CREATE INDEX IF NOT EXISTS idx_category ON fruits(category);
CREATE INDEX IF NOT EXISTS idx_status ON fruits(status);

-- 创建供应商表
CREATE TABLE IF NOT EXISTS suppliers (
  id SERIAL PRIMARY KEY,
  supplier_code VARCHAR(50) UNIQUE NOT NULL,
  supplier_name VARCHAR(100) NOT NULL,
  supplier_type VARCHAR(50) NOT NULL,
  contact_person VARCHAR(50) NOT NULL,
  contact_phone VARCHAR(20) NOT NULL,
  status VARCHAR(20) DEFAULT '合作中',
  cooperation_date DATE DEFAULT CURRENT_DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 创建供应商表索引
CREATE INDEX IF NOT EXISTS idx_supplier_code ON suppliers(supplier_code);
CREATE INDEX IF NOT EXISTS idx_supplier_name ON suppliers(supplier_name);
CREATE INDEX IF NOT EXISTS idx_supplier_type ON suppliers(supplier_type);
CREATE INDEX IF NOT EXISTS idx_supplier_status ON suppliers(status);

-- 创建订单表
CREATE TABLE IF NOT EXISTS orders (
  id SERIAL PRIMARY KEY,
  order_number VARCHAR(50) UNIQUE NOT NULL,
  customer_name VARCHAR(100) NOT NULL,
  cashier VARCHAR(50) NOT NULL,
  products TEXT NOT NULL,
  order_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  amount DECIMAL(10, 2) NOT NULL,
  status VARCHAR(20) DEFAULT '待支付',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 创建订单表索引
CREATE INDEX IF NOT EXISTS idx_order_number ON orders(order_number);
CREATE INDEX IF NOT EXISTS idx_customer_name ON orders(customer_name);
CREATE INDEX IF NOT EXISTS idx_order_time ON orders(order_time);
CREATE INDEX IF NOT EXISTS idx_order_status ON orders(status);

-- 创建投诉表
CREATE TABLE IF NOT EXISTS complaints (
  id SERIAL PRIMARY KEY,
  complaint_number VARCHAR(50) UNIQUE NOT NULL,
  order_number VARCHAR(50) NOT NULL,
  buyer_name VARCHAR(100) NOT NULL,
  product_name VARCHAR(100) NOT NULL,
  complaint_type VARCHAR(50) NOT NULL,
  complaint_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  complaint_content TEXT NOT NULL,
  contact_phone VARCHAR(20) NOT NULL,
  status VARCHAR(20) DEFAULT '待处理',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 创建投诉表索引
CREATE INDEX IF NOT EXISTS idx_complaint_number ON complaints(complaint_number);
CREATE INDEX IF NOT EXISTS idx_complaint_order_number ON complaints(order_number);
CREATE INDEX IF NOT EXISTS idx_complaint_buyer_name ON complaints(buyer_name);
CREATE INDEX IF NOT EXISTS idx_complaint_time ON complaints(complaint_time);
CREATE INDEX IF NOT EXISTS idx_complaint_status ON complaints(status);
