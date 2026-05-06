import { create } from 'zustand';
import { Board, Task } from '@shared/types';
import api from '../services/api';
import { socket } from '../services/socket.service';

interface BoardState {
  tasks: Task[];
  boards: Board[];
  currentBoard: Board | null;
  setTasks: (tasks: Task[]) => void;
  addTask: (task: Task) => void;
  updateTask: (task: Task) => void;
  deleteTask: (taskId: string) => void;
  moveTask: (taskId: string, columnId: string, position: number) => Promise<void>;
  fetchTasks: (boardId: string) => Promise<void>;
  fetchBoards: (classroomId: string) => Promise<void>;
  fetchBoard: (boardId: string) => Promise<void>;
  addColumn: (boardId: string, title: string) => Promise<void>;
  createTask: (data: any) => Promise<void>;
}

export const useBoardStore = create<BoardState>((set, get) => ({
  tasks: [],
  boards: [],
  currentBoard: null,
  setTasks: (tasks) => set({ tasks }),
  addTask: (task) => set((state) => ({ tasks: [...state.tasks, task] })),
  updateTask: (updatedTask) => set((state) => ({
    tasks: state.tasks.map((t) => (t.id === updatedTask.id ? updatedTask : t)),
  })),
  deleteTask: (taskId) => set((state) => ({
    tasks: state.tasks.filter((t) => t.id !== taskId),
  })),
  fetchTasks: async (boardId) => {
    const response = await api.get(`/tasks/board/${boardId}`);
    set({ tasks: response.data.map((t: any) => ({ 
      ...t, 
      id: t._id,
      creator: t.createdBy && typeof t.createdBy === 'object' ? t.createdBy : undefined,
      createdBy: t.createdBy && typeof t.createdBy === 'object' ? t.createdBy._id : t.createdBy
    })) });
  },
  fetchBoards: async (classroomId) => {
    const response = await api.get(`/boards/classroom/${classroomId}`);
    set({ boards: response.data.map((b: any) => ({ ...b, id: b._id })) });
  },
  fetchBoard: async (boardId) => {
    const response = await api.get(`/boards/${boardId}`);
    set({ currentBoard: { ...response.data, id: response.data._id } });
  },
  addColumn: async (boardId, title) => {
    const { currentBoard } = get();
    if (!currentBoard) return;

    const newColumn = { 
      id: Math.random().toString(36).substr(2, 9), 
      title, 
      order: currentBoard.columns.length + 1 
    };

    const updatedBoard = {
      ...currentBoard,
      columns: [...currentBoard.columns, newColumn]
    };

    set({ currentBoard: updatedBoard });

    try {
      await api.patch(`/boards/${boardId}`, { columns: updatedBoard.columns });
      socket.emit('board:update', updatedBoard);
    } catch (error) {
      set({ currentBoard });
    }
  },
  moveTask: async (taskId, columnId, position) => {
    const { tasks } = get();
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;

    const updatedTask = { ...task, columnId: columnId as any, position };
    set((state) => ({
      tasks: state.tasks.map((t) => (t.id === taskId ? updatedTask : t)),
    }));

    try {
      await api.patch(`/tasks/${taskId}`, { 
        columnId, 
        position,
        version: task.version // Send current version to check for conflicts
      });
      socket.emit('task:move', { ...updatedTask, boardId: task.boardId });
    } catch (error: any) {
      console.error('Task move failed:', error);
      // Revert on error
      set({ tasks });
    }
  },
  createTask: async (data) => {
    try {
      const res = await api.post('/tasks', data);
      const newTask = { ...res.data, id: res.data._id };
      set((state) => ({ tasks: [...state.tasks, newTask] }));
      socket.emit('task:create', newTask);
    } catch (error) {
      console.error('Failed to create task', error);
      alert('Failed to create task');
    }
  },
}));
