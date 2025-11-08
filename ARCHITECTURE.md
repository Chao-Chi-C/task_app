# 系统架构说明

## 🏗️ 三层架构

```
┌───────────────────────────────────────────────────────────┐
│                      客户端层                               │
│  ┌─────────────────────────────────────────────────┐      │
│  │  前端应用 (Vue 3 + Vite)                          │      │
│  │  运行在：192.168.6.80:5173                        │      │
│  │  - 浏览器访问                                     │      │
│  │  - 手机浏览器访问                                 │      │
│  │  - Capacitor 打包的 Android APP                   │      │
│  └─────────────────────────────────────────────────┘      │
└───────────────────┬───────────────────────────────────────┘
                    │ HTTP/WebSocket
                    │ http://192.168.6.80:3000
                    ↓
┌───────────────────────────────────────────────────────────┐
│                    应用服务层                               │
│  ┌─────────────────────────────────────────────────┐      │
│  │  后端应用 (Node.js + Express)                     │      │
│  │  运行在：192.168.6.80:3000                        │      │
│  │  监听：0.0.0.0（所有网络接口）                      │      │
│  │  - RESTful API                                   │      │
│  │  - WebSocket (Socket.io)                        │      │
│  │  - JWT 认证                                       │      │
│  │  - 文件上传                                       │      │
│  └─────────────────────────────────────────────────┘      │
└───────────────────┬───────────────────────────────────────┘
                    │ PostgreSQL Protocol
                    │ 192.168.6.61:5432
                    ↓
┌───────────────────────────────────────────────────────────┐
│                     数据持久层                              │
│  ┌─────────────────────────────────────────────────┐      │
│  │  PostgreSQL 数据库                                 │      │
│  │  位置：192.168.6.61:5432                          │      │
│  │  数据库名：alex                                    │      │
│  │  - 用户数据                                       │      │
│  │  - 任务数据                                       │      │
│  │  - 消息记录                                       │      │
│  │  - 通知记录                                       │      │
│  └─────────────────────────────────────────────────┘      │
└───────────────────────────────────────────────────────────┘
```

## 📋 关键配置

### 网络地址分配

| 组件 | IP地址 | 端口 | 说明 |
|------|--------|------|------|
| **前端开发服务器** | 192.168.6.80 | 5173 | Vite 开发服务器 |
| **后端 API 服务** | 192.168.6.80 | 3000 | Express + Socket.io |
| **PostgreSQL 数据库** | 192.168.6.61 | 5432 | 远程数据库服务器 |

### 配置文件

#### 1. 后端配置 (`backend/.env`)
```env
# 服务端口
PORT=3000

# 数据库连接（远程服务器）
DB_HOST=192.168.6.61
DB_PORT=5432
DB_USER=chaochi
DB_PASSWORD=Chaochi+521
DB_NAME=alex

# JWT 密钥
JWT_SECRET=task-app-secret-key-change-in-production-2024

# 文件上传目录
UPLOAD_DIR=./uploads
```

**关键点**：
- 后端通过代码监听 `0.0.0.0`，可以接受来自任何网络接口的连接
- 数据库地址指向远程服务器 192.168.6.61

#### 2. 前端配置 (`frontend/.env.development`)
```env
# 后端 API 地址（本机）
VITE_API_URL=http://192.168.6.80:3000

# WebSocket 地址（本机）
VITE_SOCKET_URL=http://192.168.6.80:3000
```

**关键点**：
- 前端通过本机局域网 IP 访问后端
- 支持从其他设备（如手机）访问

## 🔄 数据流

### 1. 用户注册流程

```
用户浏览器 (192.168.6.80:5173)
    ↓ POST /api/auth/register
后端服务 (192.168.6.80:3000)
    ↓ bcrypt 加密密码
    ↓ INSERT INTO users
数据库 (192.168.6.61:5432)
    ↓ 返回用户数据
后端服务
    ↓ 生成 JWT token
    ↓ 返回 JSON response
用户浏览器
```

### 2. 实时消息流程

```
用户 A 发送消息
    ↓ Socket.io emit 'send_message'
后端 Socket.io 服务
    ↓ 认证 JWT
    ↓ 保存消息到数据库
数据库
    ↓
后端 Socket.io 服务
    ↓ emit 'new_message' to room
用户 B 收到实时消息
```

## 🌐 访问方式

### 本机访问

```bash
# 前端
http://localhost:5173
http://192.168.6.80:5173

# 后端
http://localhost:3000
http://192.168.6.80:3000
```

### 手机访问（同一 WiFi）

```bash
# 前端
http://192.168.6.80:5173

# 后端 API（前端会自动调用）
http://192.168.6.80:3000
```

### Android APP 访问

```javascript
// capacitor.config.ts 中配置
server: {
  // 开发模式：实时预览
  url: 'http://192.168.6.80:5173',
  cleartext: true,
}

// 或生产模式：打包后访问
// APP 通过前端配置的 API 地址访问后端
// http://192.168.6.80:3000
```

## 🔐 安全层

### 1. 认证层
- JWT Token 认证
- Token 有效期：7天
- 密码使用 bcrypt 加密（saltRounds: 10）

### 2. 授权层
- 中间件验证 Token
- 路由级别权限控制
- 资源级别访问控制

### 3. 数据层
- PostgreSQL 连接加密
- SQL 注入防护（参数化查询）
- 外键约束保证数据完整性

## 📊 技术栈详情

### 前端
```
Vue 3.4+          - 渐进式框架
TypeScript 5.3    - 类型安全
Vite 5            - 构建工具
Tailwind CSS 3.4  - 样式框架
Pinia 2.1         - 状态管理
Vue Router 4.2    - 路由管理
Axios 1.6         - HTTP 客户端
Socket.io-client 4.7 - WebSocket 客户端
Capacitor 5.6     - 移动端打包
```

### 后端
```
Node.js 18+       - 运行时
Express 4.18      - Web 框架
TypeScript 5.3    - 类型安全
Socket.io 4.7     - WebSocket 服务器
PostgreSQL        - 数据库（通过 pg 驱动）
JWT               - 身份认证
Bcrypt 5.1        - 密码加密
Multer 1.4        - 文件上传
```

### 数据库
```
PostgreSQL 13+    - 关系型数据库
pgcrypto          - 加密扩展
UUID              - 主键生成
```

## 🚀 部署建议

### 开发环境（当前配置）
✅ 已配置完成
- 前后端在本机运行（192.168.6.80）
- 连接远程数据库（192.168.6.61）
- 支持多设备访问

### 测试环境
- 使用 Docker Compose 统一部署
- 前端 Nginx 容器
- 后端 Node.js 容器
- 数据库 PostgreSQL 容器（或使用现有）

### 生产环境
- 前端：静态文件部署到 CDN
- 后端：Node.js PM2 进程管理
- 数据库：PostgreSQL 主从复制
- 反向代理：Nginx
- HTTPS：Let's Encrypt 证书
- 监控：Prometheus + Grafana

## 📈 性能考虑

### 数据库层
- ✅ 已添加索引（user_id, task_id, created_at）
- ✅ 使用连接池（pg Pool）
- 建议：定期 VACUUM 清理
- 建议：慢查询日志分析

### 应用层
- ✅ JWT 无状态认证
- ✅ Socket.io rooms 隔离
- 建议：Redis 缓存热数据
- 建议：消息队列处理异步任务

### 网络层
- ✅ CORS 已配置
- ✅ 文件大小限制（5MB）
- 建议：Nginx gzip 压缩
- 建议：静态资源 CDN

## 🔧 监控和日志

### 日志收集
```javascript
// 建议添加日志框架
- Winston (后端)
- 控制台日志（开发）
- 文件日志（生产）
- ELK Stack（大规模）
```

### 性能监控
```
- Node.js 内存使用
- API 响应时间
- 数据库查询时间
- WebSocket 连接数
- 错误率统计
```

## 📚 相关文档

- [NETWORK_SETUP.md](NETWORK_SETUP.md) - 网络配置详解
- [QUICK_START.md](QUICK_START.md) - 快速启动指南
- [TROUBLESHOOTING.md](TROUBLESHOOTING.md) - 问题排查
- [ANDROID_BUILD_GUIDE.md](ANDROID_BUILD_GUIDE.md) - Android 打包
- [backend/README.md](backend/README.md) - 后端 API 文档
- [frontend/README.md](frontend/README.md) - 前端开发文档

---

**最后更新**：2025-11-08  
**架构版本**：1.0  
**维护者**：开发团队

