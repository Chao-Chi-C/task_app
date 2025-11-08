# 数据库设置指南

## 问题诊断

如果你遇到 "数据库 alex 不存在" 的错误，请按照以下步骤设置数据库。

## 方法 1：使用 psql 命令行（推荐）

### Windows PowerShell:

```powershell
# 1. 连接到 PostgreSQL 服务器
psql -h 192.168.6.61 -U chaochi -d postgres

# 2. 创建数据库（在 psql 提示符下输入）
CREATE DATABASE alex;

# 3. 验证数据库已创建
\l

# 4. 退出 psql
\q
```

### 一行命令创建：

```powershell
psql -h 192.168.6.61 -U chaochi -d postgres -c "CREATE DATABASE alex;"
```

## 方法 2：使用 pgAdmin 图形界面

1. 打开 pgAdmin
2. 连接到服务器 192.168.6.61
3. 右键点击 "Databases"
4. 选择 "Create" → "Database"
5. 输入数据库名称：`alex`
6. 点击 "Save"

## 方法 3：授予用户创建数据库权限

如果你有管理员权限，可以授予 chaochi 用户创建数据库的权限：

```sql
-- 以管理员身份连接
psql -h 192.168.6.61 -U postgres

-- 授予权限
ALTER USER chaochi CREATEDB;

-- 然后就可以运行我们的创建脚本了
```

## 验证数据库连接

创建数据库后，运行测试脚本验证：

```powershell
cd backend
node test-connection.js
```

你应该看到：
```
✅ Database connection successful!
Current time from DB: [当前时间]
```

## 启动应用

数据库创建成功后，启动后端：

```powershell
npm.cmd run dev
```

后端会自动创建所有需要的表。

## 常见问题

### Q: 连接超时或无法连接
**A**: 检查：
- PostgreSQL 服务是否运行
- 防火墙是否允许 5432 端口
- IP 地址 192.168.6.61 是否正确

### Q: 密码验证失败
**A**: 检查 `.env` 文件中的密码是否正确

### Q: 权限不足
**A**: 联系数据库管理员授予相应权限

## 数据库结构

后端启动时会自动创建以下表：
- `users` - 用户表
- `tasks` - 任务表
- `task_tags` - 任务标签表
- `task_images` - 任务图片表
- `messages` - 消息表
- `notifications` - 通知表

以及必要的索引以提高性能。

