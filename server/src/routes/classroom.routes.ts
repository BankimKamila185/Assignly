import { Router } from 'express';
import { createClassroom, getClassrooms, joinClassroom, getClassroomById, updateClassroom, leaveClassroom } from '../controllers/classroom.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';

const router = Router();

router.post('/', authenticate, createClassroom);
router.get('/', authenticate, getClassrooms);
router.post('/join', authenticate, joinClassroom);
router.get('/:id', authenticate, getClassroomById);
router.patch('/:id', authenticate, updateClassroom);
router.delete('/:id', authenticate, leaveClassroom);

export default router;
