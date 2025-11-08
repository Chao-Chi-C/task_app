# 🚀 从这里开始

## 欢迎使用任务协作平台！

我已经帮你检查了项目，发现了一些需要解决的问题。按照以下步骤操作即可顺利启动。

---

## ⚡ 3 步快速启动

### Step 1: 创建数据库（⏱️ 1分钟）

打开 PowerShell，执行：

```powershell
psql -h 192.168.6.61 -U chaochi -d postgres -c "CREATE DATABASE alex;"

# 注意：数据库在 192.168.6.61，但前后端服务运行在本机（192.168.6.80）
```

**输入密码**：`Chaochi+521`

> ℹ️ 如果提示权限不够，请参考 `backend/DATABASE_SETUP.md` 获取其他方法

---

### Step 2: 启动后端（⏱️ 30秒）

**打开第一个 PowerShell 窗口**：

```powershell
cd backend
npm.cmd run dev
```

等待看到：
```
✅ Connected to PostgreSQL database
✅ Database tables initialized successfully
🚀 Server is running on port 3000
```

> ⚠️ 保持这个窗口打开运行

---

### Step 3: 启动前端（⏱️ 30秒）

**打开第二个 PowerShell 窗口**：

```powershell
cd frontend
npm.cmd run dev
```

等待看到：
```
➜  Local:   http://localhost:5173/
```

---

## 🎉 完成！

打开浏览器访问：**http://localhost:5173**

你会看到登录页面。点击"立即注册"创建你的第一个账户！

---

## 📝 已经帮你完成的工作

✅ 创建了完整的项目结构  
✅ 配置了后端 API（Node.js + Express）  
✅ 配置了前端界面（Vue 3 + Vite）  
✅ 设置了数据库连接  
✅ 实现了实时消息功能（WebSocket）  
✅ 配置了 Android 打包环境  

---

## 🐛 遇到问题？

### 问题 1：数据库连接失败

**测试连接**：
```powershell
cd backend
node test-connection.js
```

**解决方法**：参见 `backend/DATABASE_SETUP.md`

### 问题 2：PowerShell 脚本执行被禁止

**记住**：所有命令都要用 `.cmd` 后缀！

✅ 正确：`npm.cmd install`  
❌ 错误：`npm install`

### 问题 3：端口被占用

**检查端口**：
```powershell
netstat -ano | findstr :3000
```

**修改端口**：编辑 `backend/.env`，将 `PORT=3000` 改为其他端口

---

## 📚 详细文档

- 📖 **完整项目说明**：`README.md`
- 🚀 **详细启动指南**：`QUICK_START.md`
- 🔧 **问题排查手册**：`TROUBLESHOOTING.md`
- 🗄️ **数据库设置**：`backend/DATABASE_SETUP.md`
- 📱 **Android 打包**：`frontend/CAPACITOR_SETUP.md`

---

## 🎯 下一步

1. **注册账户** - 创建你的第一个用户
2. **发布任务** - 点击底部的 + 按钮
3. **测试功能** - 尝试发布、接取、完成任务流程

---

## 💡 开发提示

### 实时开发

- **后端**：修改代码后自动重启
- **前端**：修改代码后自动刷新

### 查看日志

- **后端**：查看 PowerShell 窗口的输出
- **前端**：按 F12 打开浏览器开发者工具

### 停止服务

在对应的 PowerShell 窗口按 `Ctrl + C`

---

## 🌟 项目亮点

- ✨ 现代化的 UI 设计
- 💬 实时消息推送
- 🔔 即时通知系统
- 📷 图片上传支持
- 🏷️ 灵活的标签系统
- 🌓 深色模式
- 📱 移动端优化
- 🔐 安全的用户认证

---

**准备好了吗？开始第一步，创建数据库！** 🚀

如有任何问题，请查看 `TROUBLESHOOTING.md` 获取详细的问题排查指南。

