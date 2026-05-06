import React, { useState } from 'react';
import { 
  DndContext, 
  DragOverlay, 
  closestCorners, 
  KeyboardSensor, 
  PointerSensor, 
  useSensor, 
  useSensors,
  DragStartEvent,
  DragOverEvent,
  DragEndEvent,
  defaultDropAnimationSideEffects
} from '@dnd-kit/core';
import { 
  arrayMove, 
  SortableContext, 
  sortableKeyboardCoordinates, 
  verticalListSortingStrategy 
} from '@dnd-kit/sortable';
import { KanbanColumn } from './KanbanColumn';
import { TaskCard } from './TaskCard';
import { TaskModal } from './TaskModal';
import { useBoardStore } from '../store/useBoardStore';
import { Task } from '@shared/types';
import { calculateNewPosition } from '../utils/ordering';
import { Plus } from 'lucide-react';

export const KanbanBoard: React.FC = () => {
  const { tasks, moveTask, currentBoard, addColumn, createTask } = useBoardStore();
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    const task = tasks.find(t => t.id === active.id);
    if (task) setActiveTask(task);
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id;
    const overId = over.id;

    if (activeId === overId) return;

    const activeTask = tasks.find(t => t.id === activeId);
    const overTask = tasks.find(t => t.id === overId);

    // Dynamic column detection - must match the fallback logic in render
    const boardColumns = (currentBoard?.columns && currentBoard.columns.length > 0)
      ? currentBoard.columns.map(c => c.id)
      : ['todo', 'inprogress', 'inreview', 'done'];
      
    const isOverColumn = boardColumns.includes(overId as string);
    
    if (activeTask && (overTask || isOverColumn)) {
      const newColumnId = isOverColumn ? (overId as string) : overTask!.columnId;
      if (activeTask.columnId !== newColumnId) {
        // Just preview the move across columns
        moveTask(activeId as string, newColumnId, activeTask.position);
      }
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveTask(null);

    if (!over) return;

    const activeId = active.id;
    const overId = over.id;

    const activeTask = tasks.find(t => t.id === activeId);
    if (!activeTask) return;

    const boardColumns = (currentBoard?.columns && currentBoard.columns.length > 0)
      ? currentBoard.columns.map(c => c.id)
      : ['todo', 'inprogress', 'inreview', 'done'];

    const isOverColumn = boardColumns.includes(overId as string);
    const targetColumnId = isOverColumn ? (overId as string) : tasks.find(t => t.id === overId)!.columnId;

    const newPosition = calculateNewPosition(
      tasks,
      targetColumnId,
      overId,
      activeId,
      isOverColumn
    );

    moveTask(activeId as string, targetColumnId, newPosition);
  };

  const columns = (currentBoard?.columns && currentBoard.columns.length > 0)
    ? currentBoard.columns.map(col => ({
        id: col.id,
        title: col.title,
        tasks: tasks.filter(t => t.columnId === col.id).sort((a, b) => a.position - b.position)
      }))
    : [
        { id: 'todo', title: 'To Do', tasks: tasks.filter((t) => t.columnId === 'todo').sort((a, b) => a.position - b.position) },
        { id: 'inprogress', title: 'In Progress', tasks: tasks.filter((t) => t.columnId === 'inprogress' || t.columnId === 'doing').sort((a, b) => a.position - b.position) },
        { id: 'inreview', title: 'In Review', tasks: tasks.filter((t) => t.columnId === 'inreview').sort((a, b) => a.position - b.position) },
        { id: 'done', title: 'Completed', tasks: tasks.filter((t) => t.columnId === 'done').sort((a, b) => a.position - b.position) },
      ];

  const handleAddTask = async (columnId: string) => {
    const title = prompt('Enter task title:');
    if (!title || !currentBoard) return;

    await createTask({
      boardId: currentBoard.id,
      columnId,
      title,
      priority: 'medium',
      position: tasks.filter(t => t.columnId === columnId).length,
    });
  };

  return (
    <DndContext 
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div className="flex h-full gap-8 overflow-x-auto custom-scrollbar pb-4 select-none">
        {columns.map((column) => (
          <KanbanColumn
            key={column.id}
            id={column.id}
            title={column.title}
            tasks={column.tasks}
            onTaskClick={(task) => setSelectedTask(task)}
            onAddTask={() => handleAddTask(column.id)}
          />
        ))}
        
      </div>

      <DragOverlay dropAnimation={{
        sideEffects: defaultDropAnimationSideEffects({
          styles: {
            active: {
              opacity: '0.5',
            },
          },
        }),
      }}>
        {activeTask ? <TaskCard task={activeTask} /> : null}
      </DragOverlay>

      {/* 📜 TASK DETAILS MODAL */}
      {selectedTask && (
        <TaskModal 
          task={selectedTask} 
          onClose={() => setSelectedTask(null)} 
        />
      )}
    </DndContext>
  );
};
