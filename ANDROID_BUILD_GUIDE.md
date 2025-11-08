# Android APP 打包完整指南

## 📱 从 Web 到 Android APP

### 前置要求检查

**必需软件**：
- ✅ Node.js（已安装）
- ✅ 前端项目已构建成功
- ⬜ **Android Studio**（需要安装）
- ⬜ **JDK 17+**（需要安装）

---

## 🚀 第一步：安装 Android Studio

### 1. 下载安装

访问：https://developer.android.com/studio

- Windows: 下载 `.exe` 安装包
- 安装时选择 **Standard** 安装类型
- 确保勾选：
  - Android SDK
  - Android SDK Platform
  - Android Virtual Device

### 2. 配置环境变量

安装完成后，配置环境变量：

#### 查找 Android SDK 路径
打开 Android Studio → Tools → SDK Manager → 记下 **Android SDK Location**

通常在：`C:\Users\你的用户名\AppData\Local\Android\Sdk`

#### 设置环境变量（PowerShell 管理员模式）：

```powershell
# 设置 ANDROID_HOME
[System.Environment]::SetEnvironmentVariable('ANDROID_HOME', 'C:\Users\10162\AppData\Local\Android\Sdk', 'User')

# 添加到 PATH
$path = [System.Environment]::GetEnvironmentVariable('Path', 'User')
$newPath = "$path;$env:ANDROID_HOME\platform-tools;$env:ANDROID_HOME\tools"
[System.Environment]::SetEnvironmentVariable('Path', $newPath, 'User')
```

**重启 PowerShell** 使环境变量生效。

#### 验证安装：
```powershell
adb version
# 应该显示 Android Debug Bridge version...
```

---

## 📦 第二步：构建前端生产版本

```powershell
cd frontend

# 构建生产版本
npm.cmd run build
```

等待构建完成，会生成 `dist/` 目录。

---

## 🔧 第三步：初始化 Capacitor 并添加 Android

### 3.1 初始化 Capacitor（仅首次）

```powershell
cd frontend

# 初始化（如果之前没运行过）
npx.cmd cap init
```

会提示输入：
- **App name**: `TaskApp` （或你喜欢的名字）
- **App ID**: `com.taskapp.mobile`
- **Web directory**: `dist` （默认值）

### 3.2 添加 Android 平台

```powershell
# 添加 Android 平台
npx.cmd cap add android
```

这会在 `frontend/android/` 创建 Android 项目。

### 3.3 同步 Web 代码到 Android

```powershell
# 同步
npx.cmd cap sync android
```

**注意**：每次修改前端代码后，都需要：
1. `npm.cmd run build`
2. `npx.cmd cap sync android`

---

## 🏗️ 第四步：在 Android Studio 中打开项目

```powershell
# 打开 Android Studio
npx.cmd cap open android
```

或者手动打开 Android Studio，然后：
- File → Open
- 选择：`C:\Users\10162\Desktop\my_app\frontend\android`

---

## 🎮 第五步：运行和测试

### 方法 A：使用虚拟设备（模拟器）

在 Android Studio 中：

1. **创建虚拟设备**：
   - Tools → Device Manager
   - Create Device
   - 选择 **Pixel 5** 或其他设备
   - 选择系统镜像（推荐 API 33 Android 13）
   - Finish

2. **运行应用**：
   - 点击绿色三角形 ▶️ 按钮
   - 选择刚创建的虚拟设备
   - 等待应用安装并启动

### 方法 B：使用真实手机（推荐）

1. **启用开发者模式**（以小米为例）：
   - 设置 → 我的设备 → 全部参数
   - 连续点击 "MIUI 版本" 7次
   - 返回设置 → 更多设置 → 开发者选项
   - 开启 "USB 调试"

2. **连接手机**：
   - 用 USB 线连接手机和电脑
   - 手机上允许 USB 调试

3. **验证连接**：
```powershell
adb devices
# 应该看到你的设备
```

4. **运行应用**：
   - Android Studio 中点击 ▶️ 按钮
   - 选择你的真实设备
   - 应用会安装到手机上

---

## 📦 第六步：构建 APK 安装包

### 6.1 调试版 APK（快速测试）

**方法 1：使用 Gradle 命令**
```powershell
cd frontend/android
.\gradlew.bat assembleDebug
```

APK 位置：`frontend/android/app/build/outputs/apk/debug/app-debug.apk`

**方法 2：在 Android Studio 中**
- Build → Build Bundle(s) / APK(s) → Build APK(s)
- 完成后点击通知中的 "locate" 查看 APK

### 6.2 发布版 APK（正式分发）

#### 生成签名密钥（首次）

```powershell
cd frontend

# 生成密钥
keytool -genkey -v -keystore my-release-key.keystore -alias task-app-key -keyalg RSA -keysize 2048 -validity 10000
```

会提示输入：
- 密钥库密码（记住它！）
- 名称、组织等信息

**重要**：妥善保管 `my-release-key.keystore` 文件！

#### 在 Android Studio 中构建

1. Build → Generate Signed Bundle / APK
2. 选择 **APK**
3. 选择刚创建的密钥库文件
4. 输入密码和别名
5. 选择 **release** 构建类型
6. Finish

发布版 APK 位置：`frontend/android/app/build/outputs/apk/release/app-release.apk`

---

## 📲 第七步：安装和测试 APK

### 安装到手机

```powershell
# 确保手机已连接并启用 USB 调试
adb install frontend/android/app/build/outputs/apk/debug/app-debug.apk

# 或发布版
adb install frontend/android/app/build/outputs/apk/release/app-release.apk
```

或者：
- 将 APK 文件传到手机
- 在手机上点击 APK 文件安装
- 允许安装未知来源的应用

### 测试清单

测试应用的所有功能：

- [ ] 用户注册
- [ ] 用户登录
- [ ] 浏览任务广场
- [ ] 发布新任务（含图片上传）
- [ ] 接取任务
- [ ] 发送消息
- [ ] 接收实时通知
- [ ] 标记任务完成
- [ ] 查看我的任务
- [ ] 深色模式切换

---

## 🔄 开发流程

### 日常开发循环

1. **修改前端代码**
   ```powershell
   cd frontend
   # 修改 src/ 中的文件
   ```

2. **测试网页版**
   ```powershell
   npm.cmd run dev
   # 浏览器测试
   ```

3. **更新到 APP**
   ```powershell
   npm.cmd run build
   npx.cmd cap sync android
   ```

4. **在 Android Studio 运行**
   - 点击 ▶️ 按钮测试

---

## 🐛 常见问题

### Q1: npx 命令报错

**解决**：使用 `npx.cmd` 而不是 `npx`

### Q2: Android Studio 找不到 SDK

**解决**：
- Tools → SDK Manager
- 确保安装了 Android SDK Platform 33+
- 配置环境变量 ANDROID_HOME

### Q3: 构建失败 - Gradle 错误

**解决**：
```powershell
cd frontend/android
.\gradlew.bat clean
.\gradlew.bat assembleDebug
```

### Q4: 应用启动白屏

**检查**：
1. `capacitor.config.ts` 中 `webDir` 是否为 `"dist"`
2. 是否运行了 `npm run build`
3. 是否运行了 `npx cap sync`

### Q5: 无法连接后端

**两种模式**：

**开发模式**（实时预览）：
修改 `capacitor.config.ts`：
```typescript
server: {
  url: 'http://192.168.6.61:5173',
  cleartext: true,
}
```

**生产模式**（打包 APK）：
确保后端 API 地址正确，在 `.env.production` 中配置：
```
VITE_API_URL=http://192.168.6.61:3000
VITE_SOCKET_URL=http://192.168.6.61:3000
```

---

## 📊 性能优化

### 减小 APK 体积

1. **启用代码压缩**（已配置）
2. **移除未使用的资源**
3. **使用 WebP 图片格式**

### 提升启动速度

1. **启用懒加载**
2. **优化图片加载**
3. **使用 Service Worker 缓存**

---

## 🎯 总结

### 快速命令参考

```powershell
# 1. 构建前端
cd frontend
npm.cmd run build

# 2. 同步到 Android
npx.cmd cap sync android

# 3. 打开 Android Studio
npx.cmd cap open android

# 4. 构建 APK
cd android
.\gradlew.bat assembleDebug

# 5. 安装到手机
adb install app/build/outputs/apk/debug/app-debug.apk
```

---

## 📚 更多资源

- [Capacitor 官方文档](https://capacitorjs.com/docs)
- [Android Studio 文档](https://developer.android.com/studio)
- [Gradle 构建指南](https://docs.gradle.org/)

---

**🎉 恭喜！你现在可以将 Web 应用打包成 Android APP 了！**

遇到问题？查看 `TROUBLESHOOTING.md` 或提交 Issue。

