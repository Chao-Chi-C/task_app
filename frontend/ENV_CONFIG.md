# Environment Configuration

Create `.env.development` and `.env.production` files in the frontend directory.

## .env.development
```
# 使用局域网 IP，支持从任何设备访问（推荐）
VITE_API_URL=http://192.168.6.61:3000
VITE_SOCKET_URL=http://192.168.6.61:3000

# 后端监听 0.0.0.0，所以可以通过以下方式访问：
# - 本机：http://localhost:3000
# - 局域网：http://192.168.6.80:3000
# - 手机：确保在同一 WiFi 下，使用局域网地址
```

## .env.production
```
VITE_API_URL=https://your-production-api.com
VITE_SOCKET_URL=https://your-production-api.com
```

