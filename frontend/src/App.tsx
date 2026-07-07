import { Navigate, Route, BrowserRouter as Router, Routes } from 'react-router-dom';
import { Chart as ChartJS, ArcElement, BarElement, CategoryScale, LinearScale, LineElement, PointElement, Legend, Tooltip, Title } from 'chart.js';
import { AuthProvider, useAuth } from './AuthContext';
import { AppLayout } from './components/layout/AppLayout';
import { FullPageMessage } from './components/ui/StateViews';
import { AuthPage } from './pages/AuthPage';
import { DashboardPage } from './pages/DashboardPage';
import { ArticlesPage } from './pages/ArticlesPage';
import { ArticleFormPage } from './pages/ArticleFormPage';
import { ArticleReaderPage } from './pages/ArticleReaderPage';
import { ProfilePage } from './pages/ProfilePage';
import type { Role } from './types';
import type { ReactNode } from 'react';

ChartJS.register(ArcElement, BarElement, CategoryScale, LinearScale, LineElement, PointElement, Tooltip, Legend, Title);

const Protected = ({ children, role }: { children: ReactNode; role?: Role }) => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
};

function AppRoutes() {
  const { user, loading } = useAuth();
  if (loading) return <FullPageMessage title="Loading dashboard..." subtitle="Checking your session." />;

  return (
    <Routes>
      <Route path="/login" element={<AuthPage />} />
      <Route path="/register" element={<AuthPage defaultMode="register" />} />
      <Route path="/" element={<Navigate to={user ? '/dashboard' : '/login'} replace />} />
      <Route path="/dashboard" element={<Protected><AppLayout><DashboardPage /></AppLayout></Protected>} />
      <Route path="/articles" element={<Protected><AppLayout><ArticlesPage /></AppLayout></Protected>} />
      <Route path="/articles/new" element={<Protected role="teacher"><AppLayout><ArticleFormPage /></AppLayout></Protected>} />
      <Route path="/articles/:id/edit" element={<Protected role="teacher"><AppLayout><ArticleFormPage editMode /></AppLayout></Protected>} />
      <Route path="/articles/:id" element={<Protected><AppLayout><ArticleReaderPage /></AppLayout></Protected>} />
      <Route path="/profile" element={<Protected><AppLayout><ProfilePage /></AppLayout></Protected>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
}
