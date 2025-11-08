import express from 'express';
import {
  createTask,
  getTasks,
  getTaskDetail,
  acceptTask,
  completeTask,
  getMyPublishedTasks,
  getMyAcceptedTasks,
} from '../controllers/taskController';
import { authenticateToken } from '../middleware/auth';

const router = express.Router();

router.use(authenticateToken);

router.post('/', createTask);
router.get('/', getTasks);
router.get('/my/published', getMyPublishedTasks);
router.get('/my/accepted', getMyAcceptedTasks);
router.get('/:id', getTaskDetail);
router.post('/:id/accept', acceptTask);
router.post('/:id/complete', completeTask);

export default router;

