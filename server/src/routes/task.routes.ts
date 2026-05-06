import { Router } from 'express';
import { createTask, getBoardTasks, updateTask, deleteTask } from '../controllers/task.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.post('/', authenticate, createTask);
router.get('/board/:boardId', authenticate, getBoardTasks);
router.patch('/:id', authenticate, updateTask);
router.delete('/:id', authenticate, deleteTask);

export default router;
