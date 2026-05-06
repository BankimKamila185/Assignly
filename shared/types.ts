export type Role = 'teacher' | 'student';
export type Priority = 'low' | 'medium' | 'high';
export type ColumnId = 'todo' | 'doing' | 'done';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export interface Classroom {
  id: string;
  title: string;
  teacherId: string;
  studentIds: string[];
  joinCode: string;
}

export interface Board {
  id: string;
  title: string;
  classroomId: string;
  createdBy: string;
}

export interface Task {
  id: string;
  boardId: string;
  columnId: ColumnId;
  title: string;
  description?: string;
  dueDate?: string;
  tag?: string;
  priority: Priority;
  position: number;
  createdBy: string;
  creator?: {
    name: string;
    avatar?: string;
  };
}

export interface AuthResponse {
  user: User;
  accessToken: string;
}
