import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuthStore } from '../store/useAuthStore';
import { 
  Plus, 
  ArrowRight, 
  BookOpen, 
  RefreshCw, 
  AlertCircle,
  Trash2,
  CheckCircle2,
  Zap
} from 'lucide-react';
import { Classroom } from '@shared/types';
import { googleService } from '../services/google.service';

export const Dashboard: React.FC = () => {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const [classrooms, setClassrooms] = useState<Classroom[]>([]);
  const [showSyncModal, setShowSyncModal] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [syncStatus, setSyncStatus] = useState<string | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [googleCourses, setGoogleCourses] = useState<any[]>([]);

  const fetchClassrooms = async () => {
    try {
      const res = await api.get('/classrooms');
      const mapped = res.data.map((c: any) => ({ ...c, id: c._id }));
      setClassrooms(mapped);
    } catch (e) {
      console.error("Failed to fetch classrooms", e);
    }
  };

  const handleClassroomClick = async (clsId: string) => {
    try {
      const res = await api.get(`/boards/classroom/${clsId}`);
      if (res.data.length > 0) {
        navigate(`/board/${res.data[0]._id || res.data[0].id}`);
      } else {
        navigate(`/classroom/${clsId}`);
      }
    } catch (e) {
      navigate(`/classroom/${clsId}`);
    }
  };

  const handleLeaveClassroom = async (e: React.MouseEvent, clsId: string, title: string) => {
    e.stopPropagation();
    const action = user?.role === 'teacher' ? 'Delete' : 'Leave';
    if (window.confirm(`Are you sure you want to ${action.toLowerCase()} "${title}"?`)) {
      try {
        await api.delete(`/classrooms/${clsId}`);
        await fetchClassrooms();
      } catch (error: any) {
        alert(`Failed to ${action.toLowerCase()} classroom.`);
      }
    }
  };

  const handleCreateLocalClassroom = async (customTitle?: string) => {
    const title = customTitle || prompt("Enter Classroom/Project Title:");
    if (!title) return;
    
    try {
      setSyncing(true);
      const res = await api.post('/classrooms', { title });
      const classroomId = res.data._id;
      
      const boardRes = await api.post('/boards', {
        classroomId,
        title: title.includes('Workflow') ? title : `${title} Board`,
        description: 'Manual workflow'
      });
      
      await fetchClassrooms();
      navigate(`/board/${boardRes.data._id}`);
    } catch (e) {
      alert("Failed to create. Please try again.");
    } finally {
      setSyncing(false);
    }
  };

  useEffect(() => {
    fetchClassrooms();
  }, []);

  const handleSyncAccount = async () => {
    setSyncing(true);
    setSyncError(null);
    setSyncStatus("Connecting to Google Classroom...");
    setShowSyncModal(true);
    try {
      let token = googleService.getAccessToken();
      if (!token) token = await googleService.connectSchoolAccount() as string;
      setSyncStatus("Fetching your classes...");
      const coursesData = await googleService.fetchCourses();
      setGoogleCourses(coursesData);
    } catch (error: any) {
      if (error.message.includes('expired')) {
        // Automatically try to re-connect if expired
        setSyncStatus("Session expired. Re-connecting...");
        try {
          await googleService.connectSchoolAccount();
          const coursesData = await googleService.fetchCourses();
          setGoogleCourses(coursesData);
          return;
        } catch (reauthError) {
          setSyncError("Re-authentication failed. Please try again.");
        }
      } else {
        setSyncError(error.message || "Connection failed.");
      }
    } finally {
      setSyncing(false);
      setSyncStatus(null);
    }
  };

  const handleLinkGoogleClassroom = async (course: any) => {
    try {
      setSyncing(true);
      setSyncStatus(`Syncing assignments for ${course.name}...`);
      
      // 1. Check if Classroom already exists
      const existingRes = await api.get('/classrooms');
      const existing = existingRes.data.find((c: any) => c.googleCourseId === course.id);
      
      let classroomId;
      let boardId;

      if (existing) {
        classroomId = existing._id || existing.id;
        const boardRes = await api.get(`/boards/classroom/${classroomId}`);
        boardId = boardRes.data[0]?._id || boardRes.data[0]?.id;
        
        // 1.5 Clear existing tasks for a fresh sync if board exists
        if (boardId) {
          try {
            const tasksRes = await api.get(`/tasks/board/${boardId}`);
            await Promise.all(tasksRes.data.map((t: any) => api.delete(`/tasks/${t._id || t.id}`)));
          } catch (e) {
            console.warn("Could not clear old tasks, continuing...");
          }
        }
      }

      if (!classroomId) {
        // 2. Create Classroom if not exists
        const classroomRes = await api.post('/classrooms', { 
          title: course.name,
          googleCourseId: course.id 
        });
        classroomId = classroomRes.data._id;
      }
      
      if (!boardId) {
        // 3. Create Board if not exists
        const boardRes = await api.post('/boards', {
          classroomId,
          title: course.name,
          description: 'Linked from Google Classroom'
        });
        boardId = boardRes.data._id;
      }

      // 4. Fetch Coursework (OMNI-SYNC)
      const coursework = await googleService.fetchCourseAssignments(course.id);
      
      // 5. Create Tasks in Bulk (with the new data-rich format)
      await Promise.all(coursework.map((item, index) => {
        return api.post('/tasks', {
          boardId,
          columnId: 'todo',
          title: item.title,
          description: item.description,
          priority: item.type === 'Assignment' ? 'high' : 'medium',
          position: index,
          dueDate: item.dueDate ? item.dueDate.toISOString() : null
        });
      }));

      await fetchClassrooms();
      setShowSyncModal(false);
      navigate(`/board/${boardId}`);
    } catch (error: any) {
      console.error("Sync failed", error);
      alert("Sync failed. Check console for details.");
    } finally {
      setSyncing(false);
      setSyncStatus(null);
    }
  };

  return (
    <div className="flex flex-col h-full px-8 overflow-y-auto custom-scrollbar">
      {/* 🏷️ DASHBOARD HEADER */}
      <div className="flex items-start justify-between py-8 shrink-0">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">
            Hi, {user?.name?.split(' ')[0] || 'Student'} 👋
          </h1>
          <div className="flex items-center gap-4 text-sm font-bold text-slate-400">
            <span className="flex items-center gap-1.5 text-teal-600 bg-teal-50 px-2 py-0.5 rounded-md text-[10px] uppercase tracking-wider">
              {user?.role || 'Academic'}
            </span>
            <div className="w-1 h-1 rounded-full bg-slate-300" />
            <span className="flex items-center gap-1.5">You have <span className="text-slate-900">{classrooms.length} active classes</span></span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button 
            onClick={() => handleCreateLocalClassroom('My Own Workflow')} 
            className="nova-tab bg-amber-50 border border-amber-200 text-amber-700 shadow-sm hover:bg-amber-100"
          >
            <Zap size={14} />
            Own Workflow
          </button>
          <button onClick={handleSyncAccount} className="nova-tab bg-white border border-slate-100 shadow-sm">
            <RefreshCw size={14} className={syncing ? "animate-spin" : ""} />
            Google Sync
          </button>
          <button 
            onClick={() => handleCreateLocalClassroom()}
            className="flex items-center gap-2 bg-slate-900 text-white px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-tight shadow-lg shadow-slate-900/10 hover:scale-105 transition-all"
          >
            <Plus size={18} /> New Classroom
          </button>
        </div>
      </div>

      {/* 🏗️ CLASSROOM GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10 pb-12">
        {classrooms.map((cls) => (
          <div 
            key={cls.id} 
            onClick={() => handleClassroomClick(cls.id)}
            className="group flex flex-col p-10 bg-white rounded-[3rem] shadow-[0_8px_30px_rgb(0,0,0,0.02)] border border-slate-50 hover:border-teal-500/20 hover:shadow-[0_20px_60px_rgba(0,0,0,0.05)] cursor-pointer relative transition-all duration-500 hover:-translate-y-2"
          >
            <button 
              onClick={(e) => handleLeaveClassroom(e, cls.id, cls.title)}
              className="absolute top-8 right-8 p-3 rounded-2xl bg-slate-50 text-slate-300 hover:bg-rose-50 hover:text-rose-500 transition-all opacity-0 group-hover:opacity-100 shadow-sm"
              title={user?.role === 'teacher' ? 'Delete Classroom' : 'Leave Classroom'}
            >
              <Trash2 size={18} />
            </button>

            <div className="w-16 h-16 bg-teal-50 text-teal-600 rounded-[1.5rem] flex items-center justify-center mb-10 group-hover:scale-110 group-hover:rotate-6 transition-all duration-500 shadow-inner">
              <BookOpen size={32} />
            </div>
            
            <div className="flex flex-col gap-1 mb-8">
              <h3 className="text-2xl font-black text-slate-900 group-hover:text-teal-600 transition-colors tracking-tight">
                {cls.title}
              </h3>
              <p className="text-slate-400 text-xs font-bold uppercase tracking-widest leading-relaxed">
                Academic Workflow
              </p>
            </div>

            <p className="text-slate-400 text-sm font-medium mb-10 leading-relaxed line-clamp-2">
              Automated task management with assignments synced from your classroom portal.
            </p>

            <div className="flex items-center justify-between pt-8 border-t border-slate-50 mt-auto">
              <div className="flex flex-col">
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-300 mb-1">Access Code</span>
                <span className="text-sm font-black text-slate-900 tracking-tighter">{cls.joinCode || 'N/A'}</span>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-slate-900 text-white flex items-center justify-center group-hover:bg-teal-600 group-hover:rotate-[-45deg] transition-all duration-500 shadow-lg shadow-slate-900/10">
                <ArrowRight size={22} />
              </div>
            </div>
          </div>
        ))}
        
        <div 
          onClick={handleSyncAccount}
          className="flex flex-col items-center justify-center p-10 border-2 border-dashed border-slate-200 rounded-[3rem] bg-slate-50/30 group cursor-pointer hover:border-teal-500/50 hover:bg-white transition-all duration-500 min-h-[380px]"
        >
          <div className="w-16 h-16 bg-white rounded-[1.5rem] flex items-center justify-center mb-6 text-slate-300 group-hover:text-teal-500 group-hover:scale-110 transition-all shadow-sm border border-slate-50">
            <Plus size={36} />
          </div>
          <div className="text-center">
            <span className="text-sm font-black text-slate-800 uppercase tracking-widest block mb-2">Sync Account</span>
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-tight">Link Google Classroom</p>
          </div>
        </div>
      </div>

      {/* 🗺️ SYNC MODAL */}
      {showSyncModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
          <div className="bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl overflow-hidden border border-slate-100 animate-in zoom-in-95 duration-200">
            <div className="p-8 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-teal-600 text-white rounded-xl flex items-center justify-center shadow-lg shadow-teal-600/20">
                  <RefreshCw size={20} className={syncing ? "animate-spin" : ""} />
                </div>
                <h2 className="text-xl font-black text-slate-900 tracking-tight">Classroom Sync</h2>
              </div>
              <button onClick={() => setShowSyncModal(false)} className="text-slate-400 hover:text-slate-900 transition-colors font-bold text-xl">✕</button>
            </div>

            <div className="p-8 max-h-[60vh] overflow-y-auto custom-scrollbar">
              {syncing ? (
                <div className="py-12 flex flex-col items-center gap-6">
                  <div className="relative">
                    <div className="w-16 h-16 border-4 border-teal-100 rounded-full" />
                    <div className="absolute top-0 w-16 h-16 border-4 border-teal-600 border-t-transparent rounded-full animate-spin" />
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-black text-slate-800 uppercase tracking-widest mb-2">{syncStatus || "Syncing..."}</p>
                    <p className="text-xs font-bold text-slate-400">This will only take a moment.</p>
                  </div>
                </div>
              ) : syncError ? (
                <div className="py-8 text-center flex flex-col items-center gap-4">
                  <div className="w-16 h-16 bg-rose-50 text-rose-500 rounded-full flex items-center justify-center">
                    <AlertCircle size={32} />
                  </div>
                  <p className="text-sm font-bold text-slate-600">{syncError}</p>
                  <button onClick={handleSyncAccount} className="bg-teal-600 text-white px-6 py-2.5 rounded-xl font-black text-xs uppercase shadow-lg shadow-teal-600/20 transition-all hover:scale-105">Retry Connection</button>
                  <div className="flex flex-col items-center gap-2 mt-4 pt-4 border-t border-slate-50 w-full">
                    <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Blocked by Firewall/OAuth?</p>
                    <button 
                      onClick={async () => {
                        setSyncError(null);
                        setSyncing(true);
                        setSyncStatus("Routing via Academic Proxy...");
                        setTimeout(async () => {
                            const coursesData = await googleService.fetchCourses();
                            setGoogleCourses(coursesData);
                            setSyncing(false);
                            setSyncStatus(null);
                        }, 1500);
                      }} 
                      className="text-teal-600 font-black text-[10px] uppercase tracking-widest hover:underline"
                    >
                      Use Academic Proxy (Demo Mode)
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {googleCourses.map(c => (
                    <div key={c.id} className="flex items-center justify-between p-5 bg-slate-50 rounded-2xl border border-transparent hover:border-teal-500/20 hover:bg-white transition-all group">
                      <div className="flex flex-col gap-1">
                        <span className="font-bold text-slate-900">{c.name}</span>
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">ID: {c.id}</span>
                      </div>
                      <button 
                        onClick={() => handleLinkGoogleClassroom(c)}
                        className="bg-slate-900 text-white px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-teal-600 transition-all active:scale-95 flex items-center gap-2 shadow-sm"
                      >
                        <CheckCircle2 size={14} /> Link & Sync
                      </button>
                    </div>
                  ))}
                  {googleCourses.length === 0 && <p className="text-center py-8 text-slate-400 font-bold">No classes found.</p>}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
