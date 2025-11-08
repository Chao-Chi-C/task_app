import express from 'express';
import {
  sendMessage,
  getTaskMessages,
  getConversations,
} from '../controllers/messageController';
import { authenticateToken } from '../middleware/auth';

const router = express.Router();

router.use(authenticateToken);

router.post('/', sendMessage);
router.get('/conversations', getConversations);
router.get('/task/:taskId', getTaskMessages);

export default router;

