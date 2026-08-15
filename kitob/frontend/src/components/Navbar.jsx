import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { initials } from '../lib/helpers';
import NotificationDropdown from './NotificationDropdown';

const links = [
  { to: '/marketplace', label: 'Bozor' },
  { to: '/map', label: 'Xarita' },
  { to: '/community', label: 'Hamjamiyat' },
  { to: '/ai', label: 'AI yordamchi' },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const { dark, toggle } = useTheme();
  const [menu, setMenu] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-40 border-b border-white/40 dark:border-white/5 bg-navy-50/80 dark:bg-navy-950/80 backdrop-blur-xl">
      <nav className="container-x flex items-center gap-4 h-16">
        <Link to="/" className="flex items-center gap-2 font-display font-extrabold text-xl">
          <span className="w-9 h-9 rounded-xl bg-gold-500 grid place-items-center text-navy-950">📚</span>
          Kitob
        </Link>

        <div className="hidden md:flex items-center gap-1 ml-4">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to}
              className={({ isActive }) => `px-3.5 py-2 rounded-lg text-sm font-semibold transition ${isActive ? 'text-gold-600 bg-gold-500/10' : 'text-navy-500 dark:text-navy-300 hover:text-gold-600'}`}>
              {l.label}
            </NavLink>
          ))}
        </div>

        <div className="ml-auto flex items-center gap-2">
          <button onClick={toggle} className="w-10 h-10 rounded-full btn-ghost !px-0" aria-label="Tema">
            {dark ? '☀️' : '🌙'}
          </button>

          {user ? (
            <>
              <NotificationDropdown />
              <Link to="/add-book" className="btn-primary hidden sm:inline-flex text-sm">+ Kitob</Link>
              <div className="relative">
                <button onClick={() => setMenu((m) => !m)} className="w-10 h-10 rounded-full bg-navy-900 dark:bg-white text-white dark:text-navy-900 font-bold grid place-items-center overflow-hidden">
                  {user.avatar ? <img src={user.avatar} className="w-full h-full object-cover" /> : initials(user.name)}
                </button>
                <AnimatePresence>
                  {menu && (
                    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                      onMouseLeave={() => setMenu(false)}
                      className="absolute right-0 mt-2 w-52 glass rounded-2xl p-2 z-50">
                      <div className="px-3 py-2 border-b border-white/10 mb-1">
                        <p className="font-bold text-sm truncate">{user.name}</p>
                        <p className="text-xs text-navy-400 truncate">{user.email}</p>
                      </div>
                      {[['Profil', `/profile/${user._id}`], ['Almashuvlar', '/exchanges'], ['Xabarlar', '/chat']].map(([t, to]) => (
                        <button key={to} onClick={() => { setMenu(false); navigate(to); }} className="w-full text-left px-3 py-2 rounded-lg text-sm hover:bg-navy-100 dark:hover:bg-white/10">{t}</button>
                      ))}
                      {user.role === 'admin' && (
                        <button onClick={() => { setMenu(false); navigate('/admin'); }} className="w-full text-left px-3 py-2 rounded-lg text-sm hover:bg-navy-100 dark:hover:bg-white/10">⚙️ Admin panel</button>
                      )}
                      <button onClick={() => { logout(); navigate('/'); }} className="w-full text-left px-3 py-2 rounded-lg text-sm text-rose-500 hover:bg-rose-500/10">Chiqish</button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-ghost text-sm hidden sm:inline-flex">Kirish</Link>
              <Link to="/register" className="btn-primary text-sm">Ro'yxatdan o'tish</Link>
            </>
          )}

          <button onClick={() => setDrawer(true)} className="md:hidden w-10 h-10 rounded-full btn-ghost !px-0">☰</button>
        </div>
      </nav>

      {/* mobile drawer */}
      <AnimatePresence>
        {drawer && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-navy-950/50 md:hidden" onClick={() => setDrawer(false)}>
            <motion.div initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="absolute right-0 top-0 h-full w-72 glass p-6 flex flex-col gap-2" onClick={(e) => e.stopPropagation()}>
              {links.map((l) => (
                <NavLink key={l.to} to={l.to} onClick={() => setDrawer(false)}
                  className="px-4 py-3 rounded-xl font-semibold hover:bg-navy-100 dark:hover:bg-white/10">{l.label}</NavLink>
              ))}
              {user && <NavLink to="/add-book" onClick={() => setDrawer(false)} className="btn-primary mt-2">+ Kitob qo'shish</NavLink>}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
