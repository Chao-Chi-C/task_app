# 常见问题排查指南

## 🔍 我发现的问题和解决方案

### ✅ 问题 1：数据库不存在

**错误信息**：
```
❌ Database connection failed: 数据库 "alex" 不存在
```

**原因**：首次运行时数据库还未创建

**解决方案**：

使用 psql 创建数据库：

```powershell
psql -h 192.168.6.61 -U chaochi -d postgres -c "CREATE DATABASE alex;"
```

或使用交互模式：

```powershell
psql -h 192.168.6.61 -U chaochi -d postgres
CREATE DATABASE alex;
\q
```

**详细说明**：参见 `backend/DATABASE_SETUP.md`

---

### ✅ 问题 2：UUID 扩展错误

**错误信息**：
```
❌ Error initializing database: error: 无法打开扩展控制文件 "/usr/share/pgsql/extension/uuid-ossp.control"
```

**原因**：PostgreSQL 数据库缺少 `uuid-ossp` 扩展

**解决方案**：

✅ **已修复**！代码已更新为使用 PostgreSQL 内置的 `gen_random_uuid()` 函数（PostgreSQL 13+ 默认支持）。

如果你的 PostgreSQL 版本低于 13，需要：

**方法 1：升级 PostgreSQL** 到 13+ 版本（推荐）

**方法 2：手动安装扩展**（需要管理员权限）
```bash
# 以管理员身份连接
psql -h 192.168.6.61 -U postgres -d alex

# 安装扩展
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
```

**方法 3：检查 PostgreSQL 版本**
```powershell
psql -h 192.168.6.61 -U chaochi -d alex -c "SELECT version();"
```

如果版本 < 13，强烈建议升级。

---

### ✅ 问题 3：PowerShell 执行策略限制

**错误信息**：
```
npx : 无法加载文件 ...，因为在此系统上禁止运行脚本
```

**解决方案**：

使用 `.cmd` 后缀：
```powershell
npm.cmd install
npm.cmd run dev
npx.cmd cap sync android
```

而不是：
```powershell
npm install
npm run dev
npx cap sync android
```

---

### ✅ 问题 4：环境变量文件未创建

**错误**：后端或前端启动失败，无法读取配置

**解决方案**：

**后端** - 创建 `backend/.env`：
```env
PORT=3000
DB_HOST=192.168.6.61
DB_PORT=5432
DB_USER=chaochi
DB_PASSWORD=Chaochi+521
DB_NAME=alex
JWT_SECRET=task-app-secret-key-change-in-production-2024
UPLOAD_DIR=./uploads
```

**前端** - 创建 `frontend/.env.development`：
```env
# 使用本机局域网 IP，方便前后端分离和移动端测试
VITE_API_URL=http://192.168.6.80:3000
VITE_SOCKET_URL=http://192.168.6.80:3000
```

**注意**：前端连接的是本机的后端服务（192.168.6.80），后端连接的是远程数据库（192.168.6.61）

---

## 📋 完整启动检查清单

### 1. 数据库检查

```powershell
# 测试数据库连接
cd backend
node test-connection.js
```

期望输出：
```
✅ Database connection successful!
Current time from DB: [时间]
```

### 2. 后端检查

```powershell
cd backend
# 检查依赖
npm.cmd list --depth=0
# 启动服务
npm.cmd run dev
```

期望输出：
```
✅ Connected to PostgreSQL database
🔄 Initializing database tables...
✅ Database tables initialized successfully
🚀 Server is running on port 3000
📡 WebSocket server is ready
```

### 3. 前端检查

```powershell
cd frontend
# 检查依赖
npm.cmd list --depth=0
# 启动服务
npm.cmd run dev
```

期望输出：
```
VITE v5.x.x  ready in xxx ms
➜  Local:   http://localhost:5173/
➜  Network: http://192.168.x.x:5173/
```

---

## 🐛 常见运行时错误

### 错误：后端启动后立即退出

**可能原因**：
1. TypeScript 编译错误
2. 端口 3000 已被占用
3. 数据库连接失败

**排查步骤**：
```powershell
# 1. 检查端口占用
netstat -ano | findstr :3000

# 2. 测试数据库连接
node test-connection.js

# 3. 查看完整错误日志
npm.cmd run dev 2>&1 | Out-File -FilePath error.log
```

### 错误：前端页面空白

**可能原因**：
1. 后端未启动
2. API 地址配置错误
3. CORS 问题

**排查步骤**：
1. 打开浏览器开发者工具（F12）
2. 查看 Console 标签的错误
3. 查看 Network 标签的请求状态

### 错误：WebSocket 连接失败

**表现**：实时消息和通知不工作

**排查**：
1. 检查后端 Socket.io 是否正常启动
2. 查看浏览器 Network → WS 标签
3. 确认 VITE_SOCKET_URL 配置正确

---

## 🔧 快速修复命令

### 重新安装依赖

```powershell
# 后端
cd backend
Remove-Item node_modules -Recurse -Force
Remove-Item package-lock.json -Force
npm.cmd install

# 前端
cd frontend
Remove-Item node_modules -Recurse -Force
Remove-Item package-lock.json -Force
npm.cmd install
```

### 重置数据库

```powershell
# 连接到数据库
psql -h 192.168.6.61 -U chaochi -d postgres

# 删除并重新创建
DROP DATABASE IF EXISTS task_app;
CREATE DATABASE alex;
\q
```

### 清理构建缓存

```powershell
# 前端
cd frontend
Remove-Item dist -Recurse -Force
npm.cmd run build

# 后端
cd backend
Remove-Item dist -Recurse -Force
npm.cmd run build
```

---

## 📞 获取帮助

如果以上方法都无法解决问题：

1. **收集错误信息**：
   - 完整的错误消息
   - 执行的命令
   - 系统环境（Windows版本、Node版本等）

2. **检查日志文件**：
   ```powershell
   # 后端日志
   cd backend
   npm.cmd run dev > backend.log 2>&1
   
   # 前端日志
   cd frontend
   npm.cmd run dev > frontend.log 2>&1
   ```

3. **查看详细文档**：
   - `backend/README.md` - 后端详细文档
   - `frontend/README.md` - 前端详细文档
   - `backend/DATABASE_SETUP.md` - 数据库设置
   - `frontend/CAPACITOR_SETUP.md` - Android 打包

---

## ✨ 验证安装成功

运行以下命令验证所有组件正常：

```powershell
# 1. 数据库连接测试
cd backend
node test-connection.js

# 2. 启动后端（新窗口）
npm.cmd run dev

# 3. 启动前端（另一个新窗口）
cd frontend
npm.cmd run dev

# 4. 访问浏览器
# 打开 http://localhost:5173
# 应该能看到登录页面
```

如果所有步骤都成功，恭喜！🎉 你的应用已经可以正常运行了。

