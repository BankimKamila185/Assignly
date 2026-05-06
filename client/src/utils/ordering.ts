import { Task } from '@shared/types';

export const calculateNewPosition = (
  tasks: Task[],
  targetColumnId: string,
  overId: string | number,
  activeId: string | number,
  isOverColumn: boolean
): number => {
  const columnTasks = tasks
    .filter(t => t.columnId === targetColumnId && t.id !== activeId)
    .sort((a, b) => a.position - b.position);

  if (isOverColumn || columnTasks.length === 0) {
    return columnTasks.length > 0 ? columnTasks[columnTasks.length - 1].position + 1000 : 1000;
  }

  const overIndex = columnTasks.findIndex(t => t.id === overId);
  if (overIndex === -1) {
     return columnTasks.length > 0 ? columnTasks[columnTasks.length - 1].position + 1000 : 1000;
  }

  const prevTask = columnTasks[overIndex - 1];
  const nextTask = columnTasks[overIndex];

  if (!prevTask) {
    return nextTask.position / 2;
  }

  return (prevTask.position + nextTask.position) / 2;
};
