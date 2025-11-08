# Task App Backend

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create a `.env` file in the backend directory (refer to `ENV_CONFIG.md`):
```
PORT=3000
DB_HOST=192.168.6.61
DB_PORT=5432
DB_USER=chaochi
DB_PASSWORD=Chaochi+521
DB_NAME=task_app
JWT_SECRET=task-app-secret-key-change-in-production-2024
UPLOAD_DIR=./uploads
```

3. Make sure PostgreSQL is running and accessible.

4. Start the development server:
```bash
npm run dev
```

The server will automatically create the database tables on first run.

## Available Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build for production
- `npm start` - Start production server

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Tasks
- `POST /api/tasks` - Create new task (auth required)
- `GET /api/tasks` - Get all tasks with pagination and filters
- `GET /api/tasks/:id` - Get task details
- `POST /api/tasks/:id/accept` - Accept a task
- `POST /api/tasks/:id/complete` - Complete a task
- `GET /api/tasks/my/published` - Get my published tasks
- `GET /api/tasks/my/accepted` - Get my accepted tasks

### Upload
- `POST /api/upload` - Upload images (auth required)

### Messages
- `POST /api/messages` - Send message (auth required)
- `GET /api/messages/conversations` - Get all conversations
- `GET /api/messages/task/:taskId` - Get messages for a task

### Notifications
- `GET /api/notifications` - Get notifications (auth required)
- `GET /api/notifications/unread-count` - Get unread count
- `PUT /api/notifications/:id/read` - Mark notification as read
- `PUT /api/notifications/mark-all-read` - Mark all as read

## WebSocket Events

### Client to Server
- `join_task` - Join a task conversation room
- `leave_task` - Leave a task conversation room
- `send_message` - Send a message
- `typing` - Indicate typing
- `stop_typing` - Stop typing indicator

### Server to Client
- `new_message` - Receive new message
- `new_notification` - Receive new notification
- `user_typing` - User is typing
- `user_stop_typing` - User stopped typing

