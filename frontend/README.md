# Task App Frontend

基于 Vue 3 + Vite + TypeScript 开发的任务协作平台前端。

## 技术栈

- Vue 3 - 渐进式 JavaScript 框架
- Vite - 下一代前端构建工具
- TypeScript - JavaScript 的超集
- Tailwind CSS - 实用优先的 CSS 框架
- Pinia - Vue 状态管理
- Vue Router - 路由管理
- Axios - HTTP 客户端
- Socket.io-client - 实时通信
- Capacitor - 跨平台移动应用

## 开发环境设置

### 1. 安装依赖

```bash
npm install
```

### 2. 配置环境变量

创建 `.env.development` 文件：

```
VITE_API_URL=http://192.168.6.61:3000
VITE_SOCKET_URL=http://192.168.6.61:3000
```

### 3. 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:5173

## 构建

### 构建 Web 版本

```bash
npm run build
```

### 预览构建

```bash
npm run preview
```

## 功能特性

- ✅ 用户注册登录
- ✅ 任务发布与浏览
- ✅ 任务接取与完成
- ✅ 实时消息聊天
- ✅ 通知推送
- ✅ 图片上传
- ✅ 标签分类系统
- ✅ 深色模式支持

## 项目结构

```
src/
├── api/           # API 接口封装
├── assets/        # 静态资源
├── components/    # 可复用组件
├── router/        # 路由配置
├── stores/        # Pinia 状态管理
├── types/         # TypeScript 类型定义
├── views/         # 页面组件
├── App.vue        # 根组件
├── main.ts        # 入口文件
└── style.css      # 全局样式
```

## 页面路由

- `/login` - 登录
- `/register` - 注册
- `/` - 任务广场（首页）
- `/tasks/create` - 发布任务
- `/tasks/:id` - 任务详情
- `/my-tasks` - 我的任务
- `/messages` - 消息列表
- `/messages/:taskId` - 聊天页面
- `/notifications` - 通知
- `/profile` - 个人中心

## 移动端打包

参见 Capacitor 配置说明...

