import React, { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '@/services/api';

/**
 * FAIL-SAFE REDIRECTOR
 * This page is now just a bridge. If a user lands here, 
 * it immediately finds the classroom's board and redirects to it.
 */
export const ClassroomPage: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    const redirectToBoard = async () => {
      try {
        const res = await api.get(`/boards/classroom/${id}`);
        const boards = res.data;
        if (boards.length > 0) {
          navigate(`/board/${boards[0]._id || boards[0].id}`, { replace: true });
        } else {
          // If no board exists (shouldn't happen with auto-link), go to dashboard
          navigate('/dashboard', { replace: true });
        }
      } catch (err) {
        console.error('Redirect failed', err);
        navigate('/dashboard', { replace: true });
      }
    };

    if (id) {
      redirectToBoard();
    }
  }, [id, navigate]);

  return (
    <div className="max-w-6xl mx-auto py-20 flex flex-col items-center justify-center gap-4">
      <div className="w-12 h-12 border-4 border-primary-600 border-t-transparent rounded-full animate-spin"></div>
      <p className="text-slate-500 font-medium animate-pulse">Redirecting to Kanban Board...</p>
    </div>
  );
};
