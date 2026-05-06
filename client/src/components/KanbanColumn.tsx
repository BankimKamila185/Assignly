import React from 'react';
import { useSortable, SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { TaskCard } from './TaskCard';
import { MoreHorizontal, Plus } from 'lucide-react';

interface KanbanColumnProps {
  id: string;
  title: string;
  tasks: any[];
  onTaskClick: (task: any) => void;
  onAddTask: () => void;
}

const columnStyles: Record<string, { bg: string, dot: string, accent: string }> = {
  'todo': { 
    bg: 'bg-[#fef1f8]', // Soft Pink
    dot: 'bg-rose-400',
    accent: 'text-rose-600'
  },
  'inprogress': { 
    bg: 'bg-[#fff5eb]', // Soft Orange
    dot: 'bg-amber-400',
    accent: 'text-amber-600'
  },
  'doing': { 
    bg: 'bg-[#fff5eb]', // Soft Orange (Alias for Doing)
    dot: 'bg-amber-400',
    accent: 'text-amber-600'
  },
  'inreview': { 
    bg: 'bg-[#eefbff]', // Soft Blue
    dot: 'bg-sky-400',
    accent: 'text-sky-600'
  },
  'done': { 
    bg: 'bg-[#f3f0ff]', // Soft Purple
    dot: 'bg-indigo-400',
    accent: 'text-indigo-600'
  }
};

export const KanbanColumn: React.FC<KanbanColumnProps> = ({ id, title, tasks, onTaskClick, onAddTask }) => {
  const {
    setNodeRef,
    attributes,
    listeners,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id,
    data: {
      type: 'Column',
    },
  });

  const style = {
    transition,
    transform: CSS.Translate.toString(transform),
  };

  const currentStyle = columnStyles[id] || columnStyles['todo'];

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`flex flex-col w-[340px] min-h-[600px] rounded-[3rem] ${currentStyle.bg} bg-opacity-40 backdrop-blur-md p-7 transition-all duration-500 border border-white/40 shadow-[0_10px_40px_rgba(0,0,0,0.02)] ${isDragging ? 'opacity-50 scale-95 rotate-1' : ''}`}
    >
      {/* 🏷️ COLUMN HEADER */}
      <div className="flex items-center justify-between mb-8 px-2">
        <div className="flex items-center gap-4">
          <div className={`w-3 h-3 rounded-full ${currentStyle.dot} shadow-lg ring-4 ring-white`} />
          <div className="flex flex-col">
            <h2 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-0.5">Status</h2>
            <h3 className="text-sm font-black text-slate-800 tracking-tight">{title}</h3>
          </div>
          <span className="bg-white/80 px-3 py-1 rounded-xl text-[10px] font-black text-slate-500 shadow-sm border border-white">
            {tasks.length}
          </span>
        </div>
        <button className="p-2 hover:bg-white/60 rounded-xl text-slate-400 transition-all hover:text-slate-900">
          <MoreHorizontal size={18} />
        </button>
      </div>

      {/* 🏗️ TASK LIST */}
      <div className="flex flex-col gap-5 flex-1 custom-scrollbar overflow-y-auto px-1">
        <SortableContext items={tasks.map(t => t.id)} strategy={verticalListSortingStrategy}>
          {tasks.map((task) => (
            <TaskCard key={task.id} task={task} onClick={() => onTaskClick(task)} />
          ))}
        </SortableContext>
        
        {/* ADD TASK PLACEHOLDER */}
        <button 
          onClick={onAddTask}
          className="group mt-2 flex items-center justify-center gap-3 p-5 border-2 border-dashed border-slate-200/50 rounded-[2.25rem] text-slate-400 hover:border-teal-500/30 hover:bg-white/80 hover:text-teal-600 transition-all duration-500 hover:shadow-xl hover:shadow-teal-500/5"
        >
          <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center group-hover:bg-teal-50 group-hover:scale-110 transition-all">
            <Plus size={18} className="group-hover:rotate-90 transition-transform" />
          </div>
          <span className="text-[11px] font-black uppercase tracking-widest">New Entry</span>
        </button>
      </div>
    </div>
  );
};
