import { Response } from 'express';
import pool from '../config/database';
import { AuthRequest } from '../middleware/auth';

export async function createTask(req: AuthRequest, res: Response) {
  const { title, description, category, tags, imageUrls } = req.body;
  const publisherId = req.user?.userId;

  try {
    if (!title || !description) {
      return res.status(400).json({ error: 'Title and description are required' });
    }

    const client = await pool.connect();

    try {
      await client.query('BEGIN');

      // Create task
      const taskResult = await client.query(
        `INSERT INTO tasks (title, description, publisher_id, category) 
         VALUES ($1, $2, $3, $4) 
         RETURNING *`,
        [title, description, publisherId, category || null]
      );

      const task = taskResult.rows[0];

      // Add tags if provided
      if (tags && Array.isArray(tags) && tags.length > 0) {
        for (const tag of tags) {
          await client.query(
            'INSERT INTO task_tags (task_id, tag_name) VALUES ($1, $2)',
            [task.id, tag]
          );
        }
      }

      // Add images if provided
      if (imageUrls && Array.isArray(imageUrls) && imageUrls.length > 0) {
        for (const url of imageUrls) {
          await client.query(
            'INSERT INTO task_images (task_id, image_url) VALUES ($1, $2)',
            [task.id, url]
          );
        }
      }

      await client.query('COMMIT');

      // Fetch complete task with tags and images
      const completeTask = await getTaskById(task.id, client);

      res.status(201).json({
        message: 'Task created successfully',
        task: completeTask,
      });
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Create task error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function getTasks(req: AuthRequest, res: Response) {
  const { category, status, page = '1', limit = '20' } = req.query;

  try {
    const offset = (parseInt(page as string) - 1) * parseInt(limit as string);
    let query = `
      SELECT 
        t.*,
        u.username as publisher_name,
        u.avatar_url as publisher_avatar,
        a.username as acceptor_name,
        a.avatar_url as acceptor_avatar,
        COALESCE(json_agg(DISTINCT ti.image_url) FILTER (WHERE ti.image_url IS NOT NULL), '[]') as images,
        COALESCE(json_agg(DISTINCT tt.tag_name) FILTER (WHERE tt.tag_name IS NOT NULL), '[]') as tags
      FROM tasks t
      LEFT JOIN users u ON t.publisher_id = u.id
      LEFT JOIN users a ON t.acceptor_id = a.id
      LEFT JOIN task_images ti ON t.id = ti.task_id
      LEFT JOIN task_tags tt ON t.id = tt.task_id
      WHERE 1=1
    `;

    const params: any[] = [];
    let paramCount = 0;

    if (category) {
      paramCount++;
      query += ` AND t.category = $${paramCount}`;
      params.push(category);
    }

    if (status) {
      paramCount++;
      query += ` AND t.status = $${paramCount}`;
      params.push(status);
    }

    query += `
      GROUP BY t.id, u.username, u.avatar_url, a.username, a.avatar_url
      ORDER BY t.created_at DESC
      LIMIT $${paramCount + 1} OFFSET $${paramCount + 2}
    `;

    params.push(limit, offset);

    const result = await pool.query(query, params);

    // Get total count
    let countQuery = 'SELECT COUNT(*) FROM tasks WHERE 1=1';
    const countParams: any[] = [];
    let countParamCount = 0;

    if (category) {
      countParamCount++;
      countQuery += ` AND category = $${countParamCount}`;
      countParams.push(category);
    }

    if (status) {
      countParamCount++;
      countQuery += ` AND status = $${countParamCount}`;
      countParams.push(status);
    }

    const countResult = await pool.query(countQuery, countParams);
    const total = parseInt(countResult.rows[0].count);

    res.json({
      tasks: result.rows,
      pagination: {
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        total,
        pages: Math.ceil(total / parseInt(limit as string)),
      },
    });
  } catch (error) {
    console.error('Get tasks error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function getTaskDetail(req: AuthRequest, res: Response) {
  const { id } = req.params;

  try {
    const task = await getTaskById(id);

    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    res.json({ task });
  } catch (error) {
    console.error('Get task detail error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function acceptTask(req: AuthRequest, res: Response) {
  const { id } = req.params;
  const userId = req.user?.userId;

  try {
    // Check if task exists and is available
    const taskResult = await pool.query(
      'SELECT * FROM tasks WHERE id = $1',
      [id]
    );

    if (taskResult.rows.length === 0) {
      return res.status(404).json({ error: 'Task not found' });
    }

    const task = taskResult.rows[0];

    if (task.status !== 'open') {
      return res.status(400).json({ error: 'Task is not available' });
    }

    if (task.publisher_id === userId) {
      return res.status(400).json({ error: 'Cannot accept your own task' });
    }

    // Accept task
    await pool.query(
      'UPDATE tasks SET status = $1, acceptor_id = $2, updated_at = CURRENT_TIMESTAMP WHERE id = $3',
      ['accepted', userId, id]
    );

    // Create notification for publisher
    await pool.query(
      `INSERT INTO notifications (user_id, type, content, related_task_id)
       VALUES ($1, $2, $3, $4)`,
      [task.publisher_id, 'task_accepted', `Your task "${task.title}" has been accepted!`, id]
    );

    const updatedTask = await getTaskById(id);

    res.json({
      message: 'Task accepted successfully',
      task: updatedTask,
    });
  } catch (error) {
    console.error('Accept task error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function completeTask(req: AuthRequest, res: Response) {
  const { id } = req.params;
  const userId = req.user?.userId;

  try {
    const taskResult = await pool.query(
      'SELECT * FROM tasks WHERE id = $1',
      [id]
    );

    if (taskResult.rows.length === 0) {
      return res.status(404).json({ error: 'Task not found' });
    }

    const task = taskResult.rows[0];

    // Only publisher or acceptor can complete the task
    if (task.publisher_id !== userId && task.acceptor_id !== userId) {
      return res.status(403).json({ error: 'You are not authorized to complete this task' });
    }

    if (task.status === 'completed') {
      return res.status(400).json({ error: 'Task is already completed' });
    }

    // Complete task
    await pool.query(
      'UPDATE tasks SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
      ['completed', id]
    );

    // Create notifications for both parties
    const notificationContent = `Task "${task.title}" has been marked as completed!`;
    
    if (task.acceptor_id) {
      await pool.query(
        `INSERT INTO notifications (user_id, type, content, related_task_id)
         VALUES ($1, $2, $3, $4)`,
        [task.acceptor_id, 'task_completed', notificationContent, id]
      );
    }

    await pool.query(
      `INSERT INTO notifications (user_id, type, content, related_task_id)
       VALUES ($1, $2, $3, $4)`,
      [task.publisher_id, 'task_completed', notificationContent, id]
    );

    const updatedTask = await getTaskById(id);

    res.json({
      message: 'Task completed successfully',
      task: updatedTask,
    });
  } catch (error) {
    console.error('Complete task error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function getMyPublishedTasks(req: AuthRequest, res: Response) {
  const userId = req.user?.userId;

  try {
    const result = await pool.query(
      `SELECT 
        t.*,
        u.username as publisher_name,
        u.avatar_url as publisher_avatar,
        a.username as acceptor_name,
        a.avatar_url as acceptor_avatar,
        COALESCE(json_agg(DISTINCT ti.image_url) FILTER (WHERE ti.image_url IS NOT NULL), '[]') as images,
        COALESCE(json_agg(DISTINCT tt.tag_name) FILTER (WHERE tt.tag_name IS NOT NULL), '[]') as tags
      FROM tasks t
      LEFT JOIN users u ON t.publisher_id = u.id
      LEFT JOIN users a ON t.acceptor_id = a.id
      LEFT JOIN task_images ti ON t.id = ti.task_id
      LEFT JOIN task_tags tt ON t.id = tt.task_id
      WHERE t.publisher_id = $1
      GROUP BY t.id, u.username, u.avatar_url, a.username, a.avatar_url
      ORDER BY t.created_at DESC`,
      [userId]
    );

    res.json({ tasks: result.rows });
  } catch (error) {
    console.error('Get my published tasks error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function getMyAcceptedTasks(req: AuthRequest, res: Response) {
  const userId = req.user?.userId;

  try {
    const result = await pool.query(
      `SELECT 
        t.*,
        u.username as publisher_name,
        u.avatar_url as publisher_avatar,
        a.username as acceptor_name,
        a.avatar_url as acceptor_avatar,
        COALESCE(json_agg(DISTINCT ti.image_url) FILTER (WHERE ti.image_url IS NOT NULL), '[]') as images,
        COALESCE(json_agg(DISTINCT tt.tag_name) FILTER (WHERE tt.tag_name IS NOT NULL), '[]') as tags
      FROM tasks t
      LEFT JOIN users u ON t.publisher_id = u.id
      LEFT JOIN users a ON t.acceptor_id = a.id
      LEFT JOIN task_images ti ON t.id = ti.task_id
      LEFT JOIN task_tags tt ON t.id = tt.task_id
      WHERE t.acceptor_id = $1
      GROUP BY t.id, u.username, u.avatar_url, a.username, a.avatar_url
      ORDER BY t.created_at DESC`,
      [userId]
    );

    res.json({ tasks: result.rows });
  } catch (error) {
    console.error('Get my accepted tasks error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

// Helper function
async function getTaskById(id: string, client?: any) {
  const db = client || pool;
  const result = await db.query(
    `SELECT 
      t.*,
      u.username as publisher_name,
      u.avatar_url as publisher_avatar,
      a.username as acceptor_name,
      a.avatar_url as acceptor_avatar,
      COALESCE(json_agg(DISTINCT ti.image_url) FILTER (WHERE ti.image_url IS NOT NULL), '[]') as images,
      COALESCE(json_agg(DISTINCT tt.tag_name) FILTER (WHERE tt.tag_name IS NOT NULL), '[]') as tags
    FROM tasks t
    LEFT JOIN users u ON t.publisher_id = u.id
    LEFT JOIN users a ON t.acceptor_id = a.id
    LEFT JOIN task_images ti ON t.id = ti.task_id
    LEFT JOIN task_tags tt ON t.id = tt.task_id
    WHERE t.id = $1
    GROUP BY t.id, u.username, u.avatar_url, a.username, a.avatar_url`,
    [id]
  );

  return result.rows[0] || null;
}

