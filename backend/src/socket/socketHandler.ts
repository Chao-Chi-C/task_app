import { Server, Socket } from 'socket.io';
import { verifyToken } from '../utils/jwt';
import pool from '../config/database';

interface AuthSocket extends Socket {
  userId?: string;
}

export function initializeSocket(io: Server) {
  // Authentication middleware
  io.use((socket: AuthSocket, next) => {
    const token = socket.handshake.auth.token;

    if (!token) {
      return next(new Error('Authentication error: Token required'));
    }

    try {
      const decoded = verifyToken(token);
      socket.userId = decoded.userId;
      next();
    } catch (error) {
      next(new Error('Authentication error: Invalid token'));
    }
  });

  io.on('connection', (socket: AuthSocket) => {
    console.log(`✅ User connected: ${socket.userId}`);

    // Join user's personal room
    if (socket.userId) {
      socket.join(`user:${socket.userId}`);
    }

    // Join task room when user opens a task conversation
    socket.on('join_task', (taskId: string) => {
      socket.join(`task:${taskId}`);
      console.log(`User ${socket.userId} joined task room: ${taskId}`);
    });

    // Leave task room
    socket.on('leave_task', (taskId: string) => {
      socket.leave(`task:${taskId}`);
      console.log(`User ${socket.userId} left task room: ${taskId}`);
    });

    // Handle new message
    socket.on('send_message', async (data: {
      taskId: string;
      receiverId: string;
      content: string;
    }) => {
      try {
        const { taskId, receiverId, content } = data;

        // Save message to database
        const result = await pool.query(
          `INSERT INTO messages (task_id, sender_id, receiver_id, content) 
           VALUES ($1, $2, $3, $4) 
           RETURNING *`,
          [taskId, socket.userId, receiverId, content]
        );

        const message = result.rows[0];

        // Get sender info
        const senderResult = await pool.query(
          'SELECT id, username, avatar_url FROM users WHERE id = $1',
          [socket.userId]
        );

        const sender = senderResult.rows[0];

        const messageWithSender = {
          ...message,
          sender_name: sender.username,
          sender_avatar: sender.avatar_url,
        };

        // Emit to task room
        io.to(`task:${taskId}`).emit('new_message', messageWithSender);

        // Create notification for receiver
        await pool.query(
          `INSERT INTO notifications (user_id, type, content, related_task_id)
           VALUES ($1, $2, $3, $4)`,
          [receiverId, 'new_message', 'You have a new message', taskId]
        );

        // Emit notification to receiver
        io.to(`user:${receiverId}`).emit('new_notification', {
          type: 'new_message',
          content: 'You have a new message',
          taskId,
        });
      } catch (error) {
        console.error('Send message error:', error);
        socket.emit('error', { message: 'Failed to send message' });
      }
    });

    // Handle typing indicator
    socket.on('typing', (data: { taskId: string; receiverId: string }) => {
      io.to(`user:${data.receiverId}`).emit('user_typing', {
        taskId: data.taskId,
        userId: socket.userId,
      });
    });

    socket.on('stop_typing', (data: { taskId: string; receiverId: string }) => {
      io.to(`user:${data.receiverId}`).emit('user_stop_typing', {
        taskId: data.taskId,
        userId: socket.userId,
      });
    });

    // Handle disconnect
    socket.on('disconnect', () => {
      console.log(`❌ User disconnected: ${socket.userId}`);
    });
  });

  return io;
}

