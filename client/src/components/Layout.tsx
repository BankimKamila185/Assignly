import React from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { 
  Home, 
  Layout as LayoutIcon, 
  LogOut,
  Search,
  Bell,
  ChevronDown
} from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, logout } = useAuthStore();
  const location = useLocation();
  const navigate = useNavigate();

  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#eff6f3]">
      {/* 🧭 SIDEBAR */}
      <aside className="flex flex-col items-center py-8 px-4 gap-10 bg-white border-r border-slate-100 w-20 shrink-0">
        <Link to="/dashboard" className="w-12 h-12 bg-teal-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-teal-600/20 hover:scale-105 transition-transform">
          <LayoutIcon size={28} />
        </Link>

        <nav className="flex flex-col gap-6">
          <Link 
            to="/dashboard" 
            className={`nova-sidebar-icon ${isActive('/dashboard') ? 'active' : ''}`}
            title="Dashboard"
          >
            <Home size={22} />
          </Link>
          
          <button 
            className={`nova-sidebar-icon ${isActive('/board') ? 'active' : ''} opacity-40 cursor-not-allowed`}
            title="Projects (Select a classroom first)"
          >
            <LayoutIcon size={22} />
          </button>
        </nav>

        <div className="mt-auto">
          <button 
            onClick={logout} 
            className="nova-sidebar-icon text-rose-400 hover:text-rose-600 hover:bg-rose-50"
            title="Sign Out"
          >
            <LogOut size={22} />
          </button>
        </div>
      </aside>

      {/* 🏙️ MAIN CONTENT */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* TOP NAV */}
        <header className="h-20 bg-transparent flex items-center justify-between px-10 shrink-0">
          <div className="relative group flex-1 max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-teal-600 transition-colors" size={18} />
            <input 
              type="text" 
              placeholder="Search a task..."
              className="w-full pl-12 pr-4 py-2.5 bg-white rounded-2xl border border-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all text-sm font-medium"
            />
          </div>

          <div className="flex items-center gap-6">
            <button className="p-2.5 bg-white border border-slate-100 rounded-2xl text-slate-500 hover:text-slate-900 transition-colors shadow-sm relative">
              <Bell size={20} />
              <span className="absolute top-2 right-2 w-2 h-2 bg-rose-500 rounded-full border-2 border-white"></span>
            </button>
            
            <div className="flex items-center gap-3 p-1 pr-4 bg-white border border-slate-100 rounded-2xl shadow-sm cursor-pointer hover:bg-slate-50 transition-all group">
              <img 
                src={user?.photoURL || 'https://ui-avatars.com/api/?name=' + (user?.name || 'User')} 
                alt="Avatar" 
                className="w-9 h-9 rounded-xl object-cover shadow-sm group-hover:scale-105 transition-transform"
              />
              <div className="flex flex-col">
                <span className="text-sm font-black text-slate-800 leading-none">{user?.name?.split(' ')[0] || 'User'}</span>
                <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest mt-1">Active</span>
              </div>
              <ChevronDown size={14} className="text-slate-400 ml-1" />
            </div>
          </div>
        </header>

        {/* 🗺️ PAGE CONTENT */}
        <main className="flex-1 overflow-hidden">
          {children}
        </main>
      </div>
    </div>
  );
};
