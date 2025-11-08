# 快速启动指南

## 🚀 5分钟快速启动

### 准备工作：创建数据库（仅首次）

```powershell
# 方法 1：使用 psql 命令行（推荐）
psql -h 192.168.6.61 -U chaochi -d postgres -c "CREATE DATABASE alex;"

# 方法 2：或者在 psql 交互模式中
psql -h 192.168.6.61 -U chaochi -d postgres
# 然后输入：CREATE DATABASE alex;
# 退出：\q
```

如果遇到权限问题，请参考 `backend/DATABASE_SETUP.md`

### 第一步：启动后端

```powershell
# 进入后端目录
cd backend

# 创建环境配置文件（将以下内容保存为 .env）
# 注意：你的数据库连接信息
PORT=3000
DB_HOST=192.168.6.61
DB_PORT=5432
DB_USER=chaochi
DB_PASSWORD=Chaochi+521
DB_NAME=alex
JWT_SECRET=task-app-secret-key-change-in-production-2024
UPLOAD_DIR=./uploads

# 安装依赖
npm.cmd install

# 启动后端（会自动创建数据库表）
npm.cmd run dev
```

后端启动成功后会显示：
```
✅ Connected to PostgreSQL database
🔄 Initializing database tables...
✅ Database tables initialized successfully
🚀 Server is running on port 3000
📡 WebSocket server is ready
```

### 第二步：启动前端

**打开新的 PowerShell 窗口**

```powershell
# 进入前端目录
cd frontend

# 创建环境配置文件（将以下内容保存为 .env.development）
VITE_API_URL=http://192.168.6.80:3000
VITE_SOCKET_URL=http://192.168.6.80:3000

# 安装依赖
npm.cmd install

# 启动前端
npm.cmd run dev
```

前端启动成功后会显示访问地址，通常是：
```
  VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: http://192.168.x.x:5173/
```

### 第三步：访问应用

打开浏览器访问：http://localhost:5173

你会看到登录页面。点击"立即注册"创建第一个账户！

## 📱 打包 Android 应用

### 前置条件

1. ✅ 已安装 **Android Studio**
2. ✅ 已配置 **Android SDK** (API 21+)
3. ✅ 已安装 **JDK 17+**

### 打包步骤

```powershell
# 1. 构建前端生产版本
cd frontend
npm.cmd run build

# 2. 初始化 Capacitor（仅首次）
npx cap init
# 输入：
# - App name: TaskApp
# - App ID: com.taskapp.mobile

# 3. 添加 Android 平台（仅首次）
npx cap add android

# 4. 同步代码到 Android
npx cap sync android

# 5. 打开 Android Studio
npx cap open android

# 6. 在 Android Studio 中：
# - 连接 Android 设备或启动模拟器
# - 点击绿色三角形 Run 按钮
# - 或选择 Build → Generate Signed Bundle / APK 生成安装包
```

## ⚠️ 常见问题

### 问题 1：npm 命令不识别
**解决**：Windows 上使用 `npm.cmd` 而不是 `npm`

### 问题 2：数据库连接失败
**检查**：
- PostgreSQL 是否正在运行
- 数据库连接信息是否正确
- 防火墙是否允许连接

### 问题 3：前端无法连接后端
**检查**：
- 后端是否正常运行
- `.env.development` 中的 API 地址是否正确
- 浏览器控制台是否有 CORS 错误

### 问题 4：Socket.io 连接失败
**确认**：
- WebSocket 地址配置正确
- 后端 Socket.io 服务已启动

## 🎯 测试功能

### 基本功能测试流程

1. **注册账户** → 使用用户名、邮箱和密码注册
2. **登录** → 使用刚注册的账户登录
3. **发布任务** → 点击底部导航栏的 + 按钮
   - 填写标题和描述
   - 可选：添加分类、标签、图片
4. **浏览任务** → 在首页查看所有可接取的任务
5. **接取任务** → 点击任务卡片，进入详情页，点击"接取任务"
6. **发送消息** → 接取任务后，可以点击"开始对话"按钮
7. **查看通知** → 任务状态变更时会收到通知
8. **完成任务** → 在任务详情页点击"标记完成"

### 多用户测试

建议注册至少 2 个账户来测试完整流程：
- 账户 A：发布任务
- 账户 B：接取任务，并与 A 进行消息沟通

## 📚 更多文档

- **后端 API 文档**：`backend/README.md`
- **前端开发文档**：`frontend/README.md`
- **Capacitor 打包指南**：`frontend/CAPACITOR_SETUP.md`
- **完整项目说明**：`README.md`

## 💡 开发提示

### 实时更新

- **后端**：修改代码后自动重启（使用 ts-node-dev）
- **前端**：修改代码后自动热更新（使用 Vite HMR）

### 调试技巧

- **后端调试**：查看终端输出的日志
- **前端调试**：打开浏览器开发者工具（F12）
- **网络请求**：在 Network 标签查看 API 调用
- **WebSocket**：在 Network 标签的 WS 子标签查看连接状态

### 数据库查看

```bash
# 连接到数据库
psql -U chaochi -h 192.168.6.61 -d alex

# 查看所有表
\dt

# 查看用户表
SELECT * FROM users;

# 查看任务表
SELECT * FROM tasks;
```

## 🎉 开始使用

现在你可以开始使用任务协作平台了！

如果遇到任何问题，请查看各个模块的详细文档或提交 Issue。

祝你使用愉快！🚀

