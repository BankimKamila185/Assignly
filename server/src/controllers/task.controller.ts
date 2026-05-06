import { Response } from 'express';
import { Task } from '../models/Task';
import { AuthRequest } from '../middleware/auth.middleware';
import { z } from 'zod';
import { redis } from '../services/redis.service';
import { kafka } from '../services/kafka.service';

const taskCreateSchema = z.object({
  boardId: z.string(),
  columnId: z.string(),
  title: z.string().min(1),
  description: z.string().optional(),
  dueDate: z.string().nullable().optional(),
  tag: z.string().optional(),
  priority: z.enum(['low', 'medium', 'high']),
  position: z.number(),
});

export const createTask = async (req: AuthRequest, res: Response) => {
  try {
    const data = taskCreateSchema.parse(req.body);
    const task = await Task.create({ ...data, createdBy: req.user?.id });
    
    // 📨 PRODUCER: Send event to Kafka
    await kafka.produce('task-events', { action: 'create', taskId: task._id, boardId: data.boardId });
    
    // 🧹 CACHE: Invalidate board cache in Redis
    await redis.del(`board:${data.boardId}:tasks`);

    const populatedTask = await task.populate('createdBy', 'name avatar');
    res.status(201).json(populatedTask);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};

export const getBoardTasks = async (req: AuthRequest, res: Response) => {
  try {
    const cacheKey = `board:${req.params.boardId}:tasks`;
    
    // ⚡ CACHE: Check Redis first
    const cachedTasks = await redis.get(cacheKey);
    if (cachedTasks) {
      console.log('[Redis] Returning cached tasks');
      return res.json(JSON.parse(cachedTasks));
    }

    const tasks = await Task.find({ boardId: req.params.boardId })
      .populate('createdBy', 'name avatar')
      .sort('position');
    
    // ⚡ CACHE: Store in Redis for 1 hour
    await redis.set(cacheKey, JSON.stringify(tasks), 3600);

    res.json(tasks);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const updateTask = async (req: AuthRequest, res: Response) => {
  try {
    const { version, ...updateData } = req.body;
    
    // ⚔️ CONFLICT RESOLUTION: Switched to Last-Write-Wins (LWW) for smoother demo experience
    const existingTask = await Task.findById(req.params.id);
    if (!existingTask) return res.status(404).json({ error: 'Task not found' });

    const task = await Task.findByIdAndUpdate(
      req.params.id, 
      { ...updateData, $inc: { version: 1 } }, 
      { new: true }
    );

    // 📨 PRODUCER: Send move/update event to Kafka
    await kafka.produce('task-events', { action: 'update', taskId: task!._id, boardId: task!.boardId });
    
    // 🧹 CACHE: Invalidate Redis
    await redis.del(`board:${task!.boardId}:tasks`);

    res.json(task);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};

export const deleteTask = async (req: AuthRequest, res: Response) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) return res.status(404).json({ error: 'Task not found' });

    // 🧹 CACHE: Invalidate Redis
    await redis.del(`board:${task.boardId}:tasks`);

    res.json({ message: 'Task deleted' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};
