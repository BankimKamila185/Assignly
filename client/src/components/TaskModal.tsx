import React, { useState } from 'react';
import { 
  X, 
  Calendar, 
  ExternalLink, 
  Tag, 
  Type, 
  AlignLeft,
  Clock,
  Eye,
  FileText,
  ChevronLeft,
  BookOpen
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface TaskModalProps {
  task: any;
  onClose: () => void;
}

const priorityStyles: Record<string, string> = {
  'high': 'bg-rose-50 text-rose-500',
  'medium': 'bg-amber-50 text-amber-500',
  'low': 'bg-teal-50 text-teal-500'
};

export const TaskModal: React.FC<TaskModalProps> = ({ task, onClose }) => {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  if (!task) return null;

  // Extract link and determine if it's previewable
  const extractLinkData = (text: string) => {
    if (!text) return { url: null, type: 'none', original: null, classroomLink: null };

    // 1. Find all markdown links [title](url)
    const links = Array.from(text.matchAll(/\[([^\]]+)\]\(([^)]+)\)/g)).map(m => ({
      title: m[1],
      url: m[2]
    }));

    // 2. Find any raw URLs
    const rawUrls = text.match(/https?:\/\/[^\s]+/g) || [];

    // 3. Prioritize finding a DRIVE file
    const driveUrl = links.find(l => l.url.includes('drive.google.com') || l.url.includes('docs.google.com'))?.url || 
                    rawUrls.find(u => u.includes('drive.google.com') || u.includes('docs.google.com'));

    // 4. Find the Classroom portal link
    const classroomUrl = links.find(l => l.title.toLowerCase().includes('classroom'))?.url || 
                        rawUrls.find(u => u.includes('classroom.google.com'));

    // 5. General attachment
    const attachmentUrl = links.find(l => l.title.toLowerCase().includes('attachment'))?.url;

    const finalUrl = driveUrl || attachmentUrl || rawUrls[0];

    if (!finalUrl) return { url: null, type: 'none', original: null, classroomLink: classroomUrl };

    // Detect Drive or Google Docs files for better previewing
    if (finalUrl.includes('drive.google.com') || finalUrl.includes('docs.google.com')) {
      const fileIdMatch = finalUrl.match(/\/d\/(.*?)\//) || finalUrl.match(/id=(.*?)(&|$)/);
      if (fileIdMatch) {
        return { 
          url: `https://docs.google.com/viewer?srcid=${fileIdMatch[1]}&pid=explorer&efh=false&a=v&chrome=false&embedded=true`, 
          type: 'drive',
          original: `https://drive.google.com/file/d/${fileIdMatch[1]}/view`,
          classroomLink: classroomUrl
        };
      }
    }

    return { 
      url: finalUrl, 
      type: 'other', 
      original: finalUrl,
      classroomLink: classroomUrl
    };
  };

  const linkData = extractLinkData(task.description || '');

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-end bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-300">
      <div className={`bg-white h-full shadow-2xl flex flex-col transition-all duration-500 ease-out ${previewUrl ? 'w-[95vw]' : 'w-full max-w-xl'} animate-in slide-in-from-right`}>
        
        {/* 🏔️ HEADER */}
        <div className="flex items-center justify-between p-8 border-b border-slate-50 shrink-0">
          <div className="flex items-center gap-3">
            {previewUrl ? (
              <button 
                onClick={() => setPreviewUrl(null)}
                className="flex items-center gap-2 text-sm font-black text-teal-600 hover:text-teal-700 transition-colors"
              >
                <ChevronLeft size={18} /> Back to Details
              </button>
            ) : (
              <>
                <div className="w-10 h-10 bg-teal-50 text-teal-600 rounded-xl flex items-center justify-center shadow-sm">
                  <Type size={20} />
                </div>
                <h2 className="text-xl font-black text-slate-900 tracking-tight">Task Details</h2>
              </>
            )}
          </div>
          <button 
            onClick={onClose}
            className="w-10 h-10 flex items-center justify-center rounded-xl bg-slate-50 text-slate-400 hover:text-slate-900 hover:bg-slate-100 transition-all"
          >
            <X size={20} />
          </button>
        </div>

        {/* 📜 CONTENT AREA */}
        <div className="flex-1 flex overflow-hidden">
          
          {/* LEFT SIDE: PREVIEWER */}
          {previewUrl && (
            <div className="flex-1 bg-slate-100 border-r border-slate-200 relative animate-in fade-in zoom-in-95 duration-500">
              <iframe 
                src={previewUrl}
                className="w-full h-full border-none"
                title="Document Preview"
                allow="autoplay"
              />
            </div>
          )}

          {/* RIGHT SIDE / MAIN CONTENT: DETAILS */}
          <div className={`flex-1 overflow-y-auto p-10 custom-scrollbar ${previewUrl ? 'max-w-md bg-slate-50/30' : ''}`}>
            {/* Title Section */}
            <div className="mb-10">
              <div className="flex items-center gap-3 mb-4">
                <span className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest ${priorityStyles[task.priority || 'medium']}`}>
                  {task.priority || 'Medium'}
                </span>
                {task.dueDate && (
                  <span className="flex items-center gap-1.5 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                    <Clock size={12} />
                    Due {new Date(task.dueDate).toLocaleDateString()}
                  </span>
                )}
              </div>
              <h1 className="text-3xl font-black text-slate-900 leading-tight mb-2">
                {task.title}
              </h1>
            </div>

            {/* 🔗 SOURCES & LINKS */}
            {linkData.url && (
              <div className="flex flex-col gap-4 mb-10">
                {/* Direct Drive File */}
                {linkData.type === 'drive' && (
                  <div className="bg-teal-600 text-white p-6 rounded-[2.5rem] shadow-lg shadow-teal-600/20">
                    <div className="flex items-center gap-2 mb-4">
                      <FileText size={18} />
                      <span className="text-[10px] font-black uppercase tracking-[0.2em]">Direct Drive File</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => setPreviewUrl(linkData.url)}
                        className="flex-1 bg-white text-teal-600 py-3 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-teal-50 transition-all flex items-center justify-center gap-2"
                      >
                        <Eye size={16} /> In-Project Preview
                      </button>
                      <button 
                        onClick={() => {
                          navigator.clipboard.writeText(linkData.original || '');
                          alert("Drive link copied!");
                        }}
                        className="w-12 h-12 bg-teal-500 text-white rounded-xl flex items-center justify-center hover:bg-teal-400 transition-all"
                        title="Copy Drive URL"
                      >
                        <Tag size={18} />
                      </button>
                    </div>
                  </div>
                )}

                {/* Classroom Portal */}
                <div className="bg-slate-900 text-white p-6 rounded-[2.5rem] shadow-lg shadow-slate-900/10">
                  <div className="flex items-center gap-2 mb-4">
                    <BookOpen size={18} className="text-teal-400" />
                    <span className="text-[10px] font-black uppercase tracking-[0.2em]">Classroom Portal</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="text-[10px] text-slate-400 font-bold max-w-[200px]">Access the original assignment page on Google Classroom.</p>
                    <div className="flex gap-2">
                      <a 
                        href={linkData.original || '#'} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 bg-slate-800 text-teal-400 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-teal-600 hover:text-white transition-all shadow-sm"
                      >
                        Open Drive <ExternalLink size={14} />
                      </a>
                      <a 
                        href={task.classroomLink || '#'} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 bg-slate-800 text-white px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-700 transition-all shadow-sm"
                      >
                        Classroom <BookOpen size={14} />
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Description Section */}
            <div className="mb-10">
              <div className="flex items-center gap-2 mb-6 text-slate-400">
                <AlignLeft size={16} />
                <span className="text-xs font-black uppercase tracking-widest">Description & Sync Data</span>
              </div>
              <div className="prose prose-slate prose-sm max-w-none text-slate-600 font-medium leading-relaxed">
              <ReactMarkdown
                components={{
                  a: ({ node, ...props }) => (
                    <a 
                      {...props} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="text-teal-600 hover:text-teal-700 font-black underline decoration-teal-100 underline-offset-4"
                      onClick={(e) => e.stopPropagation()}
                    />
                  )
                }}
              >
                {task.description || "No additional notes provided."}
              </ReactMarkdown>
            </div>
            </div>
          </div>
        </div>

        {/* 🛠️ FOOTER / ACTIONS */}
        {!previewUrl && (
          <div className="p-8 border-t border-slate-50 bg-slate-50/50 flex items-center justify-end gap-4 shrink-0">
            <button 
              onClick={onClose}
              className="px-6 py-3 rounded-xl font-black text-xs uppercase tracking-widest text-slate-400 hover:text-slate-900 transition-colors"
            >
              Close Detail
            </button>
            <button 
              className="flex items-center gap-2 bg-slate-900 text-white px-8 py-3 rounded-xl font-black text-xs uppercase tracking-widest shadow-lg shadow-slate-900/10 hover:scale-105 transition-all"
            >
              Mark as Done <CheckCircle2 size={14} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

const CheckCircle2 = ({ size, className }: { size: number, className?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z"/><path d="m9 12 2 2 4-4"/>
  </svg>
);
