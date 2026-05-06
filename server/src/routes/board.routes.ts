import { Router } from 'express';
import { createBoard, getClassroomBoards, getBoardById, updateBoard } from '../controllers/board.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';

const router = Router();

router.post('/', authenticate, createBoard);
router.patch('/:id', authenticate, updateBoard);
router.get('/:id', authenticate, getBoardById);
router.get('/classroom/:classroomId', authenticate, getClassroomBoards);

export default router;
