import React, { useEffect } from 'react';

export const AuthCallback: React.FC = () => {
  useEffect(() => {
    // 1. Extract token from URL hash (#access_token=...)
    const hash = window.location.hash;
    if (hash) {
      const params = new URLSearchParams(hash.substring(1));
      const accessToken = params.get('access_token');
      
      if (accessToken) {
        // 2. Save to localStorage
        localStorage.setItem('google_access_token', accessToken);
        console.log('Google Access Token saved successfully');
      }
    }
    
    // 3. Close the popup window
    window.close();
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 border-4 border-teal-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-slate-600 font-bold uppercase tracking-widest text-xs">Authenticating with Google...</p>
      </div>
    </div>
  );
};
