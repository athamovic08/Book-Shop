import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import api from '../lib/api';

const ICONS = { exchange: '🔄', message: '💬', follow: '👤', wishlist: '❤', system: '🔔' };

export default function NotificationDropdown() {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const ref = useRef();

  const load = () => api.get('/notifications').then((r) => setItems(r.data)).catch(() => {});
  useEffect(() => { load(); const t = setInterval(load, 20000); return () => clearInterval(t); }, []);
  useEffect(() => {
    const h = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    document.addEventListener('click', h); return () => document.removeEventListener('click', h);
  }, []);

  const unread = items.filter((i) => !i.read).length;
  const toggle = async () => {
    setOpen((o) => !o);
    if (!open && unread) { await api.put('/notifications/read').catch(() => {}); load(); }
  };

  return (
    <div className="relative" ref={ref}>
      <button onClick={toggle} className="relative w-10 h-10 rounded-full grid place-items-center btn-ghost !px-0">
        🔔
        {unread > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-gold-500 text-navy-950 text-[11px] font-bold grid place-items-center">
            {unread}
          </span>
        )}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, scale: 0.97 }}
            className="absolute right-0 mt-2 w-80 glass rounded-2xl p-2 z-50 max-h-96 overflow-y-auto"
          >
            <p className="px-3 py-2 font-bold text-sm">Bildirishnomalar</p>
            {items.length === 0 && <p className="px-3 py-6 text-center text-sm text-navy-400">Hozircha bo'sh 📭</p>}
            {items.map((n) => (
              <div key={n._id} className={`flex gap-3 px-3 py-2.5 rounded-xl text-sm ${!n.read ? 'bg-gold-500/10' : ''}`}>
                <span>{ICONS[n.type] || '🔔'}</span>
                <div><p>{n.text}</p><span className="text-xs text-navy-400">{new Date(n.createdAt).toLocaleString('uz')}</span></div>
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
