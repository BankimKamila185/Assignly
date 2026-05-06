import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { MoreHorizontal } from 'lucide-react';

interface TaskCardProps {
  task: any;
  onClick?: () => void;
}

const priorityStyles: Record<string, string> = {
  'High': 'bg-rose-50 text-rose-500',
  'Medium': 'bg-amber-50 text-amber-500',
  'Low': 'bg-teal-50 text-teal-500'
};

export const TaskCard: React.FC<TaskCardProps> = ({ task, onClick }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: task.id,
    data: {
      type: 'Task',
      task,
    },
  });

  const style = {
    transition,
    transform: CSS.Translate.toString(transform),
  };

  const priority = task.priority || 'Medium';

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={onClick}
      className={`bg-white/90 backdrop-blur-sm p-6 rounded-[2.25rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white/50 hover:border-teal-500/20 hover:shadow-[0_20px_50px_rgba(0,0,0,0.1)] hover:scale-[1.02] transition-all duration-500 cursor-grab active:cursor-grabbing group ${
        isDragging ? 'opacity-30' : ''
      }`}
    >
      {/* 🏷️ CARD HEADER */}
      <div className="flex items-center justify-between mb-5">
        <div className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${priorityStyles[priority]}`}>
          {priority}
        </div>
        <button className="text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity hover:text-slate-600">
          <MoreHorizontal size={14} />
        </button>
      </div>

      {/* 📝 CONTENT */}
      <h4 className="text-sm font-black text-slate-800 mb-3 leading-tight group-hover:text-teal-700 transition-colors">
        {task.title}
      </h4>
      <p className="text-[11px] font-bold text-slate-400 leading-relaxed line-clamp-2">
        {task.description || "No additional notes provided for this task."}
      </p>
    </div>
  );
};
