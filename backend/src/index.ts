import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { createServer } from 'http';
import { Server } from 'socket.io';
import path from 'path';
import { initDatabase } from './config/initDatabase';
import { initializeSocket } from './socket/socketHandler';

// Routes
import authRoutes from './routes/auth';
import taskRoutes from './routes/tasks';
import uploadRoutes from './routes/upload';
import messageRoutes from './routes/messages';
import notificationRoutes from './routes/notifications';

dotenv.config();

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: '*', // In production, specify exact origins
    methods: ['GET', 'POST'],
  },
});

const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded files
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/notifications', notificationRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' });
});

// Initialize Socket.io
initializeSocket(io);

// Initialize database and start server
async function startServer() {
  try {
    await initDatabase();
    
    httpServer.listen(PORT,  () => {
      console.log(`🚀 Server is running on port ${PORT}`);
      console.log(`📡 WebSocket server is ready`);
      console.log(`🔗 Local:   http://localhost:${PORT}`);
      console.log(`🔗 Network: http://192.168.6.80:${PORT}`);
      console.log(`💡 Tip: Use Network address to access from other devices`);
      console.log(`📊 Database: 192.168.6.61:5432`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

startServer();

export { app, io };

