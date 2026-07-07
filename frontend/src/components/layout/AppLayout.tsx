import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../AuthContext';
import type { ReactNode } from 'react';

const roleLabel = (role?: string) => (role === 'teacher' ? 'Teacher' : 'Student');

export const AppLayout = ({ children }: { children: ReactNode }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div>
          <div className="brand">Student Analytics</div>
          <p className="muted">MERN dashboard for reading and article insights</p>
        </div>
        <nav className="nav">
          <NavLink to="/dashboard" className={({ isActive }) => (isActive ? 'active' : undefined)}>
            Dashboard
          </NavLink>
          <NavLink to="/articles" className={({ isActive }) => (isActive ? 'active' : undefined)}>
            Articles
          </NavLink>
          {user?.role === 'teacher' && (
            <NavLink to="/articles/new" className={({ isActive }) => (isActive ? 'active' : undefined)}>
              New Article
            </NavLink>
          )}
          <NavLink to="/profile" className={({ isActive }) => (isActive ? 'active' : undefined)}>
            Profile
          </NavLink>
        </nav>
        <div className="sidebar-card">
          <div className="sidebar-name">{user?.name}</div>
          <div className="muted">{roleLabel(user?.role)}</div>
          <button
            className="btn btn-secondary full"
            onClick={() => {
              logout();
              navigate('/login');
            }}
          >
            Logout
          </button>
        </div>
      </aside>
      <main className="content">
        <header className="topbar">
          <div>
            <h1>Welcome back, {user?.name}</h1>
            <p className="muted">Role: {roleLabel(user?.role)}</p>
          </div>
        </header>
        {children}
      </main>
    </div>
  );
};

