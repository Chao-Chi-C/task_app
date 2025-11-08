# Capacitor Android 打包指南

## 前置要求

### 1. 安装 Android Studio
- 下载并安装 [Android Studio](https://developer.android.com/studio)
- 安装 Android SDK (API 21 或更高版本)
- 配置 ANDROID_HOME 环境变量

### 2. 安装 Java Development Kit (JDK)
- 安装 JDK 17 或更高版本
- 配置 JAVA_HOME 环境变量

## 初始化 Capacitor

### 1. 安装 Capacitor CLI（如果还没安装）

```bash
npm install
```

### 2. 初始化 Capacitor（首次运行）

```bash
npx cap init
```

按照提示输入：
- App name: TaskApp
- App ID: com.taskapp.mobile
- Web directory: dist

### 3. 添加 Android 平台

```bash
npx cap add android
```

## 构建和同步

### 1. 构建 Web 应用

```bash
npm run build
```

### 2. 同步到 Android 项目

```bash
npx cap sync android
```

## 开发和调试

### 方法 1: 在 Android Studio 中打开

```bash
npx cap open android
```

然后在 Android Studio 中：
1. 连接 Android 设备或启动模拟器
2. 点击 Run 按钮（绿色三角形）

### 方法 2: 命令行运行

```bash
npx cap run android
```

## 实时开发（可选）

如果想要实时调试，可以修改 `capacitor.config.ts`：

```typescript
server: {
  url: 'http://192.168.6.61:5173',
  cleartext: true,
  allowNavigation: ['192.168.6.61'],
},
```

然后：
1. 确保手机和电脑在同一网络
2. 运行 `npm run dev`
3. 运行 `npx cap sync android`
4. 在 Android Studio 中运行

## 构建发布版 APK

### 1. 生成签名密钥（首次）

```bash
keytool -genkey -v -keystore my-release-key.keystore -alias my-key-alias -keyalg RSA -keysize 2048 -validity 10000
```

### 2. 在 Android Studio 中构建

1. 打开 `android/` 目录
2. 选择 Build → Generate Signed Bundle / APK
3. 选择 APK
4. 选择或创建密钥库
5. 选择 release 构建类型
6. 点击 Finish

APK 将生成在 `android/app/build/outputs/apk/release/` 目录

### 3. 或使用 Gradle 命令行构建

```bash
cd android
./gradlew assembleRelease
```

## 常用命令

```bash
# 构建 Web 应用
npm run build

# 同步到 Android
npx cap sync android

# 复制 Web 资源到 Android
npx cap copy android

# 更新 Capacitor 插件
npx cap update android

# 打开 Android Studio
npx cap open android

# 运行到设备
npx cap run android

# 清理构建缓存
cd android && ./gradlew clean
```

## 权限配置

在 `android/app/src/main/AndroidManifest.xml` 中已包含必要权限：

```xml
<uses-permission android:name="android.permission.INTERNET" />
<uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
<uses-permission android:name="android.permission.CAMERA" />
<uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE" />
<uses-permission android:name="android.permission.WRITE_EXTERNAL_STORAGE" />
```

## 常见问题

### 问题 1: "Command not found: npx"
确保已安装 Node.js 和 npm。

### 问题 2: Android SDK 未找到
设置 ANDROID_HOME 环境变量指向 Android SDK 路径。

### 问题 3: 白屏问题
检查 `capacitor.config.ts` 中的 `webDir` 配置是否正确为 'dist'。

### 问题 4: 网络请求失败
确保在 `AndroidManifest.xml` 中配置了网络权限和 cleartext 流量。

## 性能优化

1. 启用代码分割和懒加载
2. 压缩图片资源
3. 使用 PWA 缓存策略
4. 优化 bundle 大小

## 图标和启动页

将图标和启动页放在：
- `android/app/src/main/res/mipmap-*` (图标)
- `android/app/src/main/res/drawable-*` (启动页)

或使用 Capacitor 资源生成工具：

```bash
npm install -g @capacitor/assets
npx capacitor-assets generate --android
```

## 注意事项

1. 每次修改 Web 代码后都需要运行 `npm run build` 和 `npx cap sync`
2. 如果添加了新的 Capacitor 插件，需要运行 `npx cap sync`
3. 生产环境需要使用 HTTPS
4. 记得妥善保管签名密钥文件

