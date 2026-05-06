import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Login } from './pages/LoginPage';
import { Register } from './pages/RegisterPage';
import { Dashboard } from './pages/DashboardPage';
import { ClassroomPage } from './pages/ClassroomPage';
import { BoardPage } from './pages/BoardPage';
import { TeacherAuthPage } from './pages/TeacherAuthPage';
import { AuthCallback } from './pages/AuthCallback';
import { useAuthStore } from './store/useAuthStore';

const App: React.FC = () => {
  const { user, isLoading, checkAuth } = useAuthStore();

  useEffect(() => {
    checkAuth();
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-primary-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-500 font-medium animate-pulse">Initializing Planner...</p>
        </div>
      </div>
    );
  }

  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/login" element={!user ? <Login /> : <Navigate to="/dashboard" />} />
          <Route path="/register" element={!user ? <Register /> : <Navigate to="/dashboard" />} />
          <Route path="/teacher-login" element={!user ? <TeacherAuthPage /> : <Navigate to="/dashboard" />} />
          
          {/* Protected Routes */}
          <Route path="/dashboard" element={user ? <Dashboard /> : <Navigate to="/login" />} />
          <Route path="/classroom/:id" element={user ? <ClassroomPage /> : <Navigate to="/login" />} />
          <Route path="/board/:id" element={user ? <BoardPage /> : <Navigate to="/login" />} />
          <Route path="/auth-callback" element={<AuthCallback />} />
          
          <Route path="/" element={<Navigate to={user ? "/dashboard" : "/login"} />} />
        </Routes>
      </Layout>
    </Router>
  );
};

export default App;
