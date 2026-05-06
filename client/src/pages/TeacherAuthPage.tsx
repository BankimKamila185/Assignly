import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '@/store/useAuthStore';

type AuthMode = 'login' | 'register';

export const TeacherAuthPage: React.FC = () => {
  const [mode, setMode] = useState<AuthMode>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const navigate = useNavigate();
  const { login, register, loginWithGoogle } = useAuthStore();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (mode === 'register') {
      if (!email.endsWith('@itm.edu')) {
        setError('Teacher accounts require an @itm.edu institutional email.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
      if (password.length < 6) {
        setError('Password must be at least 6 characters.');
        return;
      }
    }

    setIsSubmitting(true);
    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        await register(email, password, name, 'teacher');
      }
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message || (mode === 'login' ? 'Login failed. Please check your credentials.' : 'Registration failed. Please try again.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError('');
    setIsSubmitting(true);
    try {
      await loginWithGoogle('teacher');
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Google authentication failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="teacher-auth-wrapper">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap');

        .teacher-auth-wrapper {
          position: fixed;
          top: 0; left: 0;
          width: 100vw; height: 100vh;
          background: #030712;
          display: flex;
          font-family: 'Inter', sans-serif;
          overflow: hidden;
        }

        /* ── Left Panel ── */
        .teacher-left-panel {
          display: none;
          flex: 1;
          position: relative;
          background: linear-gradient(135deg, #1e1b4b 0%, #312e81 40%, #4c1d95 100%);
          flex-direction: column;
          justify-content: center;
          align-items: flex-start;
          padding: 60px;
          overflow: hidden;
        }

        @media (min-width: 900px) {
          .teacher-left-panel { display: flex; }
        }

        .teacher-left-panel::before {
          content: '';
          position: absolute;
          width: 500px; height: 500px;
          background: radial-gradient(circle, rgba(139,92,246,0.3), transparent 70%);
          top: -100px; right: -100px;
          border-radius: 50%;
        }

        .teacher-left-panel::after {
          content: '';
          position: absolute;
          width: 400px; height: 400px;
          background: radial-gradient(circle, rgba(16,185,129,0.15), transparent 70%);
          bottom: -100px; left: -100px;
          border-radius: 50%;
        }

        .panel-badge {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          background: rgba(139,92,246,0.2);
          border: 1px solid rgba(139,92,246,0.4);
          color: #c4b5fd;
          padding: 6px 14px;
          border-radius: 100px;
          font-size: 12px;
          font-weight: 600;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          margin-bottom: 32px;
          position: relative;
          z-index: 1;
        }

        .panel-badge .dot {
          width: 6px; height: 6px;
          background: #a78bfa;
          border-radius: 50%;
          animation: pulse-dot 2s infinite;
        }

        @keyframes pulse-dot {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.4; transform: scale(0.7); }
        }

        .panel-heading {
          font-size: 44px;
          font-weight: 900;
          line-height: 1.1;
          color: white;
          margin: 0 0 20px;
          position: relative;
          z-index: 1;
        }

        .panel-heading span {
          background: linear-gradient(135deg, #a78bfa, #34d399);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .panel-desc {
          font-size: 16px;
          color: rgba(255,255,255,0.6);
          line-height: 1.7;
          max-width: 360px;
          position: relative;
          z-index: 1;
          margin-bottom: 48px;
        }

        .panel-features {
          list-style: none;
          padding: 0; margin: 0;
          display: flex;
          flex-direction: column;
          gap: 16px;
          position: relative;
          z-index: 1;
        }

        .panel-features li {
          display: flex;
          align-items: center;
          gap: 12px;
          color: rgba(255,255,255,0.75);
          font-size: 14px;
          font-weight: 500;
        }

        .feature-icon {
          width: 32px; height: 32px;
          background: rgba(139,92,246,0.2);
          border: 1px solid rgba(139,92,246,0.3);
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 15px;
          flex-shrink: 0;
        }

        /* ── Right Panel (form) ── */
        .teacher-right-panel {
          flex: 1;
          max-width: 500px;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          padding: 40px 32px;
          overflow-y: auto;
          margin: 0 auto;
        }

        .form-card {
          width: 100%;
          max-width: 420px;
        }

        .form-header {
          margin-bottom: 36px;
          text-align: left;
        }

        .back-link {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          color: #6b7280;
          font-size: 13px;
          text-decoration: none;
          margin-bottom: 28px;
          transition: color 0.2s;
        }

        .back-link:hover { color: #a78bfa; }

        .portal-chip {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          background: rgba(139,92,246,0.1);
          border: 1px solid rgba(139,92,246,0.25);
          color: #a78bfa;
          padding: 4px 12px;
          border-radius: 100px;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          margin-bottom: 14px;
        }

        .form-title {
          font-size: 30px;
          font-weight: 800;
          color: white;
          margin: 0 0 6px;
        }

        .form-subtitle {
          font-size: 14px;
          color: #6b7280;
          margin: 0;
        }

        /* ── Mode Toggle ── */
        .mode-toggle {
          display: flex;
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 12px;
          padding: 4px;
          margin-bottom: 28px;
        }

        .mode-btn {
          flex: 1;
          padding: 9px;
          border: none;
          border-radius: 9px;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.25s ease;
          background: transparent;
          color: #6b7280;
        }

        .mode-btn.active {
          background: linear-gradient(135deg, #7c3aed, #5b21b6);
          color: white;
          box-shadow: 0 4px 12px rgba(124,58,237,0.35);
        }

        /* ── Error ── */
        .error-box {
          background: rgba(239,68,68,0.08);
          border: 1px solid rgba(239,68,68,0.2);
          color: #f87171;
          padding: 12px 14px;
          border-radius: 10px;
          font-size: 13px;
          margin-bottom: 20px;
          display: flex;
          align-items: flex-start;
          gap: 8px;
        }

        /* ── Form Fields ── */
        .field {
          margin-bottom: 18px;
        }

        .field label {
          display: block;
          font-size: 11px;
          font-weight: 700;
          color: #6b7280;
          text-transform: uppercase;
          letter-spacing: 0.07em;
          margin-bottom: 7px;
        }

        .field-wrap {
          position: relative;
        }

        .field-wrap svg {
          position: absolute;
          left: 13px;
          top: 50%;
          transform: translateY(-50%);
          color: #4b5563;
          pointer-events: none;
        }

        .field-wrap input {
          width: 100%;
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 10px;
          padding: 11px 14px 11px 40px;
          color: white;
          font-size: 14px;
          font-family: 'Inter', sans-serif;
          transition: all 0.2s ease;
          box-sizing: border-box;
        }

        .field-wrap input::placeholder { color: #374151; }

        .field-wrap input:focus {
          outline: none;
          border-color: #7c3aed;
          background: rgba(124,58,237,0.05);
          box-shadow: 0 0 0 3px rgba(124,58,237,0.12);
        }

        .field-hint {
          margin-top: 5px;
          font-size: 11px;
          color: #4b5563;
        }

        /* ── Submit Button ── */
        .btn-submit {
          width: 100%;
          background: linear-gradient(135deg, #7c3aed, #5b21b6);
          color: white;
          border: none;
          padding: 13px;
          border-radius: 10px;
          font-size: 15px;
          font-weight: 700;
          font-family: 'Inter', sans-serif;
          cursor: pointer;
          margin-top: 8px;
          transition: all 0.25s ease;
          box-shadow: 0 8px 20px -5px rgba(124,58,237,0.4);
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
        }

        .btn-submit:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 12px 24px -5px rgba(124,58,237,0.55);
        }

        .btn-submit:disabled {
          opacity: 0.6;
          cursor: not-allowed;
          transform: none;
        }

        /* ── Spinner ── */
        .spinner {
          width: 16px; height: 16px;
          border: 2px solid rgba(255,255,255,0.3);
          border-top-color: white;
          border-radius: 50%;
          animation: spin 0.7s linear infinite;
        }

        @keyframes spin { to { transform: rotate(360deg); } }

        /* ── Divider ── */
        .divider {
          display: flex;
          align-items: center;
          gap: 12px;
          margin: 20px 0;
          color: #374151;
          font-size: 11px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.08em;
        }

        .divider::before, .divider::after {
          content: '';
          flex: 1;
          height: 1px;
          background: rgba(255,255,255,0.06);
        }

        /* ── Google Button ── */
        .btn-google {
          width: 100%;
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.08);
          color: rgba(255,255,255,0.75);
          padding: 11px;
          border-radius: 10px;
          font-size: 14px;
          font-weight: 600;
          font-family: 'Inter', sans-serif;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          transition: all 0.2s ease;
        }

        .btn-google:hover:not(:disabled) {
          background: rgba(255,255,255,0.08);
          border-color: rgba(255,255,255,0.14);
          transform: translateY(-1px);
        }

        .btn-google:disabled { opacity: 0.5; cursor: not-allowed; }

        /* ── Footer ── */
        .form-footer {
          text-align: center;
          margin-top: 24px;
          font-size: 13px;
          color: #4b5563;
        }

        .form-footer a {
          color: #a78bfa;
          text-decoration: none;
          font-weight: 600;
        }

        .form-footer a:hover { text-decoration: underline; }
      `}</style>

      {/* ── Left decorative panel ── */}
      <div className="teacher-left-panel">
        <div className="panel-badge">
          <span className="dot" />
          Teacher Portal
        </div>
        <h1 className="panel-heading">
          Empower your<br /><span>classroom</span>
        </h1>
        <p className="panel-desc">
          Manage assignments, track student progress, and collaborate in real-time — all from one powerful dashboard built for educators.
        </p>
        <ul className="panel-features">
          <li>
            <span className="feature-icon">📋</span>
            Create &amp; manage classroom boards
          </li>
          <li>
            <span className="feature-icon">👥</span>
            Invite students &amp; monitor tasks
          </li>
          <li>
            <span className="feature-icon">⚡</span>
            Real-time collaboration via live updates
          </li>
          <li>
            <span className="feature-icon">📊</span>
            Track progress across all assignments
          </li>
        </ul>
      </div>

      {/* ── Right form panel ── */}
      <div className="teacher-right-panel">
        <div className="form-card">
          <div className="form-header">
            <Link to="/login" className="back-link">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M19 12H5M5 12l7 7M5 12l7-7"/></svg>
              Back to Student Login
            </Link>
            <div className="portal-chip">
              <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>
              ITM Faculty Portal
            </div>
            <h1 className="form-title">
              {mode === 'login' ? 'Welcome back,' : 'Join as Faculty,'}
            </h1>
            <p className="form-subtitle">
              {mode === 'login'
                ? 'Sign in with your @itm.edu credentials'
                : 'Create your faculty account with your @itm.edu email'}
            </p>
          </div>

          {/* Mode toggle */}
          <div className="mode-toggle">
            <button className={`mode-btn ${mode === 'login' ? 'active' : ''}`} onClick={() => { setMode('login'); setError(''); }}>
              Sign In
            </button>
            <button className={`mode-btn ${mode === 'register' ? 'active' : ''}`} onClick={() => { setMode('register'); setError(''); }}>
              Register
            </button>
          </div>

          {error && (
            <div className="error-box">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ flexShrink: 0, marginTop: 1 }}><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {mode === 'register' && (
              <div className="field">
                <label>Full Name</label>
                <div className="field-wrap">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                  <input
                    type="text"
                    placeholder="Prof. Jane Smith"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    required
                    autoComplete="name"
                  />
                </div>
              </div>
            )}

            <div className="field">
              <label>Institutional Email</label>
              <div className="field-wrap">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
                <input
                  type="email"
                  placeholder="yourname@itm.edu"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                />
              </div>
              {mode === 'register' && (
                <p className="field-hint">⚠️ Must be your official @itm.edu faculty email</p>
              )}
            </div>

            <div className="field">
              <label>Password</label>
              <div className="field-wrap">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                <input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                />
              </div>
            </div>

            {mode === 'register' && (
              <div className="field">
                <label>Confirm Password</label>
                <div className="field-wrap">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                  <input
                    type="password"
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={e => setConfirmPassword(e.target.value)}
                    required
                    autoComplete="new-password"
                  />
                </div>
              </div>
            )}

            <button type="submit" className="btn-submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <><span className="spinner" /> {mode === 'login' ? 'Signing in…' : 'Creating account…'}</>
              ) : (
                <>{mode === 'login' ? 'Sign In to Portal' : 'Create Faculty Account'}
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
                </>
              )}
            </button>
          </form>

          <div className="divider">or continue with</div>

          <button className="btn-google" onClick={handleGoogleLogin} disabled={isSubmitting}>
            <svg width="18" height="18" viewBox="0 0 24 24">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-1 .67-2.28 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            Continue with Google (@itm.edu)
          </button>

          <p className="form-footer">
            Are you a student?{' '}
            <Link to="/login">Use student portal →</Link>
          </p>
        </div>
      </div>
    </div>
  );
};
