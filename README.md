# 任务协作平台

一个基于 Vue 3 + Node.js 的现代化任务发布与协作平台，支持打包成 Android 移动应用。

## 项目概述

这是一个类似"冒险者大厅"的任务协作系统，用户可以：
- 📝 发布任务，描述需求
- 🎯 浏览和接取感兴趣的任务
- 💬 通过实时消息与协作者沟通
- 🔔 接收任务状态变更的实时通知
- 📷 上传任务相关图片
- 🏷️ 使用标签和分类组织任务

## 技术栈

### 后端
- **Node.js** + **Express** - 服务器框架
- **TypeScript** - 类型安全
- **PostgreSQL** - 关系型数据库
- **Socket.io** - WebSocket 实时通信
- **JWT** - 身份认证
- **Multer** - 文件上传处理

### 前端
- **Vue 3** - 渐进式前端框架
- **Vite** - 下一代构建工具
- **TypeScript** - 类型安全
- **Tailwind CSS** - 实用优先的 CSS 框架
- **Pinia** - 状态管理
- **Vue Router** - 路由管理
- **Axios** - HTTP 客户端
- **Socket.io-client** - 实时通信客户端
- **Capacitor** - 移动应用打包

## 项目结构

```
my_app/
├── backend/           # Node.js 后端
│   ├── src/
│   │   ├── config/    # 数据库配置
│   │   ├── controllers/ # 业务逻辑控制器
│   │   ├── middleware/  # 中间件（认证等）
│   │   ├── models/      # 数据模型
│   │   ├── routes/      # API 路由
│   │   ├── services/    # 业务服务
│   │   ├── socket/      # WebSocket 处理
│   │   └── utils/       # 工具函数
│   └── uploads/         # 上传文件存储
│
├── frontend/          # Vue 3 前端
│   ├── src/
│   │   ├── api/       # API 接口封装
│   │   ├── components/ # 可复用组件
│   │   ├── router/     # 路由配置
│   │   ├── stores/     # Pinia 状态管理
│   │   ├── types/      # TypeScript 类型
│   │   └── views/      # 页面组件
│   └── android/       # Android 项目（生成）
│
└── prototype/         # UI 原型参考
```

## 快速开始

> 🚀 **新用户请先阅读**：[START_HERE.md](START_HERE.md) - 3步快速启动指南  
> 🐛 **遇到问题？**：[TROUBLESHOOTING.md](TROUBLESHOOTING.md) - 问题排查手册

### 环境要求

- Node.js 18+
- PostgreSQL 12+
- npm 或 yarn
- (可选) Android Studio - 用于打包 Android 应用

### 1. 数据库设置

```powershell
# 方法 1：快速创建（推荐）
psql -h 192.168.6.61 -U chaochi -d postgres -c "CREATE DATABASE alex;"

# 方法 2：交互式创建
psql -h 192.168.6.61 -U chaochi -d postgres
CREATE DATABASE alex;
\q
```

详细说明请参考：[backend/DATABASE_SETUP.md](backend/DATABASE_SETUP.md)

### 2. 后端设置

```bash
cd backend

# 安装依赖
npm install

# 创建 .env 文件
cat > .env << EOF
PORT=3000
DB_HOST=192.168.6.61
DB_PORT=5432
DB_USER=chaochi
DB_PASSWORD=Chaochi+521
DB_NAME=alex
JWT_SECRET=task-app-secret-key-change-in-production-2024
UPLOAD_DIR=./uploads
EOF

# 启动开发服务器（会自动初始化数据库表）
npm run dev
```

后端将在 http://localhost:3000 运行

### 3. 前端设置

```bash
cd frontend

# 安装依赖
npm install

# 创建 .env.development 文件
cat > .env.development << EOF
VITE_API_URL=http://192.168.6.80:3000
VITE_SOCKET_URL=http://192.168.6.80:3000
EOF

# 启动开发服务器
npm run dev
```

前端将在 http://localhost:5173 运行

### 4. 访问应用

打开浏览器访问 http://localhost:5173

## 功能特性

### 用户系统
- ✅ 用户注册和登录
- ✅ JWT Token 认证
- ✅ 个人资料管理

### 任务管理
- ✅ 发布任务（支持图片上传）
- ✅ 浏览任务广场
- ✅ 分类和标签筛选
- ✅ 接取任务
- ✅ 完成任务
- ✅ 查看我的任务（发布的/接取的）

### 消息系统
- ✅ 实时消息聊天（WebSocket）
- ✅ 任务相关的私聊
- ✅ 消息未读提示
- ✅ 消息历史记录

### 通知系统
- ✅ 任务被接取通知
- ✅ 任务完成通知
- ✅ 新消息通知
- ✅ 实时推送（WebSocket）
- ✅ 通知已读标记

### UI/UX
- ✅ 响应式设计
- ✅ 深色模式支持
- ✅ 移动端优化
- ✅ Material Design 图标

## API 文档

### 认证相关
- `POST /api/auth/register` - 用户注册
- `POST /api/auth/login` - 用户登录

### 任务相关
- `GET /api/tasks` - 获取任务列表
- `POST /api/tasks` - 创建任务
- `GET /api/tasks/:id` - 获取任务详情
- `POST /api/tasks/:id/accept` - 接取任务
- `POST /api/tasks/:id/complete` - 完成任务
- `GET /api/tasks/my/published` - 我发布的任务
- `GET /api/tasks/my/accepted` - 我接取的任务

### 消息相关
- `GET /api/messages/conversations` - 获取对话列表
- `GET /api/messages/task/:taskId` - 获取任务消息
- `POST /api/messages` - 发送消息

### 通知相关
- `GET /api/notifications` - 获取通知列表
- `GET /api/notifications/unread-count` - 未读数量
- `PUT /api/notifications/:id/read` - 标记已读
- `PUT /api/notifications/mark-all-read` - 全部已读

### 文件上传
- `POST /api/upload` - 上传图片

详细 API 文档请参考 `backend/README.md`

## Android 打包

详细打包说明请参考 `frontend/CAPACITOR_SETUP.md`

简要步骤：

```bash
cd frontend

# 1. 构建生产版本
npm run build

# 2. 初始化 Capacitor（首次）
npx cap init

# 3. 添加 Android 平台（首次）
npx cap add android

# 4. 同步代码到 Android 项目
npx cap sync android

# 5. 在 Android Studio 中打开
npx cap open android

# 6. 在 Android Studio 中构建和运行
```

## 开发指南

### 数据库迁移

数据库表会在后端首次启动时自动创建。如需手动初始化：

```bash
cd backend
npm run dev
# 数据库表将自动创建
```

### 添加新的 API

1. 在 `backend/src/controllers/` 创建控制器
2. 在 `backend/src/routes/` 创建路由
3. 在 `backend/src/index.ts` 注册路由

### 添加新的页面

1. 在 `frontend/src/views/` 创建页面组件
2. 在 `frontend/src/router/index.ts` 添加路由
3. 更新导航组件

## 部署

### 后端部署

1. 设置生产环境变量
2. 构建 TypeScript: `npm run build`
3. 启动服务: `npm start`
4. 建议使用 PM2 进程管理

### 前端部署

1. 构建生产版本: `npm run build`
2. 将 `dist/` 目录部署到 Web 服务器
3. 配置 Nginx 反向代理（推荐）

## 性能优化建议

- 数据库索引已创建（参见 `backend/src/config/initDatabase.ts`）
- 图片建议压缩到 5MB 以下
- 使用 CDN 加速静态资源
- 启用 Nginx gzip 压缩
- 配置合适的数据库连接池大小

## 安全建议

- ✅ 密码使用 bcrypt 加密存储
- ✅ JWT Token 认证
- ✅ 文件上传类型和大小限制
- ⚠️ 生产环境请更换 JWT_SECRET
- ⚠️ 生产环境使用 HTTPS
- ⚠️ 配置 CORS 白名单

## 项目截图

UI 设计参考位于 `prototype/` 目录

## 贡献

欢迎提交 Issue 和 Pull Request！

## 许可证

MIT License

## 联系方式

如有问题，请提交 Issue。

