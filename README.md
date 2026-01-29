# 鲜果时光管理系统 - 登录系统

## 技术栈
- Vue 3 (Composition API)
- Vue Router 4
- ES6+
- HTML5 / CSS3
- Express.js
- PostgreSQL
- bcrypt (密码哈希)

## 功能特性
- ✅ 响应式登录界面（适配各种浏览器大小）
- ✅ 夏日池塘主题背景
- ✅ 账号密码登录
- ✅ 用户注册
- ✅ 忘记密码（重置密码）
- ✅ 密码哈希存储（bcrypt）
- ✅ 登录后跳转主界面
- ✅ 左侧绿色导航栏
- ✅ 顶部栏（水果商城图标、用户名、退出登录）
- ✅ 路由守卫（未登录自动跳转登录页）

## 安装步骤

### 1. 安装依赖
```bash
npm install
```

### 2. 创建数据库
在PostgreSQL中执行：
```sql
CREATE DATABASE fruitai_db;
```

然后连接到新数据库并执行 `server/init-db.sql` 文件创建用户表。

或者使用命令行：
```bash
psql -U postgres -c "CREATE DATABASE fruitai_db;"
psql -U postgres -d fruitai_db -f server/init-db.sql
```

### 3. 配置环境变量
编辑 `.env` 文件，设置数据库连接信息：
```
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=123456
DB_NAME=fruitai_db
```

### 4. 启动服务

**启动后端服务器：**
```bash
npm run server
```

**启动前端开发服务器（新终端）：**
```bash
npm run dev
```

### 5. 访问应用
打开浏览器访问：http://localhost:3000

## 项目结构
```
fruitai/
├── src/
│   ├── components/
│   │   ├── LoginPage.vue    # 登录页面组件
│   │   ├── Sidebar.vue      # 左侧导航栏组件
│   │   └── TopBar.vue        # 顶部栏组件
│   ├── layouts/
│   │   └── MainLayout.vue    # 主界面布局
│   ├── views/
│   │   └── Dashboard.vue     # 主页面
│   ├── router/
│   │   └── index.js          # 路由配置
│   ├── App.vue              # 根组件
│   ├── main.js              # 入口文件
│   └── style.css           # 全局样式
├── server/
│   ├── db.js                # 数据库连接池
│   ├── index.js            # Express服务器
│   ├── init-db.sql         # 数据库初始化脚本
│   └── init-database.js    # 自动创建数据库脚本
├── index.html              # HTML入口
├── vite.config.js          # Vite配置
├── package.json            # 项目配置
└── .env                   # 环境变量
```

## API接口

### POST /api/login
登录接口
```json
{
  "username": "用户名",
  "password": "密码"
}
```

### POST /api/register
注册接口
```json
{
  "username": "用户名",
  "password": "密码"
}
```

### POST /api/forgot-password
重置密码接口
```json
{
  "username": "用户名",
  "newPassword": "新密码"
}
```

## 注意事项
- 密码使用bcrypt进行哈希存储，确保安全性
- 所有密码至少需要6位字符
- 用户名在数据库中唯一
- 前端运行在3000端口，后端API运行在3001端口
