import { Response } from 'express';
import { Board } from '../models/Board';
import { AuthRequest } from '../middleware/auth.middleware';
import { z } from 'zod';

const boardSchema = z.object({
  title: z.string().min(3),
  classroomId: z.string(),
});

export const createBoard = async (req: AuthRequest, res: Response) => {
  try {
    const { title, classroomId } = boardSchema.parse(req.body);

    const board = await Board.create({
      title,
      classroomId,
      createdBy: req.user?.id,
      columns: [
        { id: 'todo', title: 'To Do', order: 1 },
        { id: 'inprogress', title: 'In Progress', order: 2 },
        { id: 'done', title: 'Done', order: 3 },
      ]
    });

    res.status(201).json(board);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};

export const getClassroomBoards = async (req: AuthRequest, res: Response) => {
  try {
    const boards = await Board.find({ classroomId: req.params.classroomId });
    res.json(boards);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const getBoardById = async (req: AuthRequest, res: Response) => {
  try {
    const board = await Board.findById(req.params.id).populate('classroomId');
    if (!board) return res.status(404).json({ error: 'Board not found' });
    res.json(board);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const updateBoard = async (req: AuthRequest, res: Response) => {
  try {
    const board = await Board.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!board) return res.status(404).json({ error: 'Board not found' });
    res.json(board);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};
