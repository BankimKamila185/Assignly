import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { 
  Layout as LayoutIcon, 
  List, 
  Plus, 
  MoreHorizontal
} from 'lucide-react';
import { KanbanBoard } from '../components/KanbanBoard';
import { useBoardStore } from '../store/useBoardStore';
import api from '../services/api';

export const BoardPage: React.FC = () => {
  const { id } = useParams();
  const { fetchTasks, fetchBoard, currentBoard, createTask } = useBoardStore();
  const [activeTab, setActiveTab] = useState('board');

  useEffect(() => {
    if (id) {
      fetchBoard(id);
      fetchTasks(id);
    }
  }, [id, fetchBoard, fetchTasks]);

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* 🏷️ CLEANED BOARD HEADER - REMOVED AVATARS, UPDATED TEXT, EXTRA TABS */}
      <div className="bg-white border-b border-slate-100 px-10 pt-8 pb-0 shrink-0">
        <div className="flex items-start justify-between mb-8">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-[10px] font-black text-teal-600 bg-teal-50 px-2 py-0.5 rounded uppercase tracking-[0.2em]">Active Project</span>
            </div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">{currentBoard?.title || 'General'}</h1>
          </div>

          <div className="flex items-center gap-3">
            <button className="p-2.5 bg-slate-50 text-slate-400 hover:text-slate-900 rounded-xl transition-all">
              <MoreHorizontal size={20} />
            </button>
            <button 
              onClick={() => {
                const title = prompt('Enter task title:');
                if (title && id) {
                  createTask({
                    boardId: id,
                    columnId: 'todo',
                    title,
                    priority: 'medium',
                    position: 0
                  });
                }
              }}
              className="bg-slate-900 text-white px-6 py-3 rounded-xl font-black text-[11px] uppercase tracking-widest shadow-lg shadow-slate-900/10 hover:scale-105 transition-all flex items-center gap-2"
            >
              <Plus size={16} /> New Task
            </button>
          </div>
        </div>

        {/* 📑 MINIMALIST TABS - ONLY CORE TABS REMAINING */}
        <div className="flex items-center gap-10">
          {[
            { id: 'board', icon: LayoutIcon, label: 'Kanban Board' },
            { id: 'list', icon: List, label: 'Task List' }
          ].map((tab) => (
            <button 
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 pb-4 text-[11px] font-black uppercase tracking-[0.15em] transition-all relative ${
                activeTab === tab.id ? 'text-teal-600' : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              <tab.icon size={16} />
              {tab.label}
              {activeTab === tab.id && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-teal-600 rounded-full" />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* 🗺️ MAIN BOARD AREA */}
      <div className="flex-1 overflow-x-auto overflow-y-hidden custom-scrollbar bg-[#eff6f3] p-10">
        <KanbanBoard />
      </div>
    </div>
  );
};
