import { Response } from 'express';
import pool from '../config/database';
import { AuthRequest } from '../middleware/auth';

export async function sendMessage(req: AuthRequest, res: Response) {
  const { taskId, receiverId, content } = req.body;
  const senderId = req.user?.userId;

  try {
    if (!taskId || !receiverId || !content) {
      return res.status(400).json({ error: 'Task ID, receiver ID, and content are required' });
    }

    // Verify task exists and user is involved
    const taskResult = await pool.query(
      `SELECT * FROM tasks 
       WHERE id = $1 AND (publisher_id = $2 OR acceptor_id = $2)`,
      [taskId, senderId]
    );

    if (taskResult.rows.length === 0) {
      return res.status(403).json({ error: 'You are not authorized to send messages for this task' });
    }

    // Create message
    const result = await pool.query(
      `INSERT INTO messages (task_id, sender_id, receiver_id, content) 
       VALUES ($1, $2, $3, $4) 
       RETURNING *`,
      [taskId, senderId, receiverId, content]
    );

    const message = result.rows[0];

    // Create notification
    await pool.query(
      `INSERT INTO notifications (user_id, type, content, related_task_id)
       VALUES ($1, $2, $3, $4)`,
      [receiverId, 'new_message', 'You have a new message', taskId]
    );

    res.status(201).json({
      message: 'Message sent successfully',
      data: message,
    });
  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function getTaskMessages(req: AuthRequest, res: Response) {
  const { taskId } = req.params;
  const userId = req.user?.userId;

  try {
    // Verify user is involved in the task
    const taskResult = await pool.query(
      `SELECT * FROM tasks 
       WHERE id = $1 AND (publisher_id = $2 OR acceptor_id = $2)`,
      [taskId, userId]
    );

    if (taskResult.rows.length === 0) {
      return res.status(403).json({ error: 'You are not authorized to view messages for this task' });
    }

    // Get messages
    const result = await pool.query(
      `SELECT 
        m.*,
        s.username as sender_name,
        s.avatar_url as sender_avatar,
        r.username as receiver_name,
        r.avatar_url as receiver_avatar
      FROM messages m
      LEFT JOIN users s ON m.sender_id = s.id
      LEFT JOIN users r ON m.receiver_id = r.id
      WHERE m.task_id = $1
      ORDER BY m.created_at ASC`,
      [taskId]
    );

    // Mark messages as read
    await pool.query(
      'UPDATE messages SET is_read = TRUE WHERE task_id = $1 AND receiver_id = $2',
      [taskId, userId]
    );

    res.json({ messages: result.rows });
  } catch (error) {
    console.error('Get task messages error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function getConversations(req: AuthRequest, res: Response) {
  const userId = req.user?.userId;

  try {
    const result = await pool.query(
      `SELECT DISTINCT ON (t.id)
        t.id as task_id,
        t.title as task_title,
        t.status as task_status,
        CASE 
          WHEN t.publisher_id = $1 THEN t.acceptor_id
          ELSE t.publisher_id
        END as other_user_id,
        CASE 
          WHEN t.publisher_id = $1 THEN a.username
          ELSE p.username
        END as other_user_name,
        CASE 
          WHEN t.publisher_id = $1 THEN a.avatar_url
          ELSE p.avatar_url
        END as other_user_avatar,
        (SELECT content FROM messages 
         WHERE task_id = t.id 
         ORDER BY created_at DESC LIMIT 1) as last_message,
        (SELECT created_at FROM messages 
         WHERE task_id = t.id 
         ORDER BY created_at DESC LIMIT 1) as last_message_time,
        (SELECT COUNT(*) FROM messages 
         WHERE task_id = t.id AND receiver_id = $1 AND is_read = FALSE) as unread_count
      FROM tasks t
      LEFT JOIN users p ON t.publisher_id = p.id
      LEFT JOIN users a ON t.acceptor_id = a.id
      WHERE (t.publisher_id = $1 OR t.acceptor_id = $1)
        AND t.status != 'open'
        AND EXISTS (SELECT 1 FROM messages WHERE task_id = t.id)
      ORDER BY t.id, last_message_time DESC NULLS LAST`,
      [userId]
    );

    res.json({ conversations: result.rows });
  } catch (error) {
    console.error('Get conversations error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

