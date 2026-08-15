import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function Loader({ label = 'Yuklanmoqda...' }) {
  return (
    <div className="grid place-items-center py-32 text-navy-400">
      <div className="w-10 h-10 border-4 border-navy-200 dark:border-white/10 border-t-gold-500 rounded-full animate-spin" />
      <p className="mt-4 text-sm">{label}</p>
    </div>
  );
}

export function ProtectedRoute({ children, adminOnly }) {
  const { user, loading } = useAuth();
  const loc = useLocation();
  if (loading) return <Loader />;
  if (!user) return <Navigate to="/login" state={{ from: loc.pathname }} replace />;
  if (adminOnly && user.role !== 'admin') return <Navigate to="/" replace />;
  return children;
}

export function EmptyState({ icon = '📭', title, sub }) {
  return (
    <div className="text-center py-20">
      <div className="text-5xl mb-3">{icon}</div>
      <p className="font-bold text-lg">{title}</p>
      {sub && <p className="text-navy-400 text-sm mt-1">{sub}</p>}
    </div>
  );
}

export function Avatar({ user, size = 'w-11 h-11' }) {
  const init = (user?.name || '?').split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();
  return (
    <div className={`${size} rounded-full bg-navy-900 dark:bg-white text-white dark:text-navy-900 font-bold grid place-items-center overflow-hidden shrink-0`}>
      {user?.avatar ? <img src={user.avatar} className="w-full h-full object-cover" alt="" /> : init}
    </div>
  );
}
