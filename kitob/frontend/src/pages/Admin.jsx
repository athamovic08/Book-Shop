import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import Page from '../components/Page';
import { Loader } from '../components/misc';
import { fmtSom } from '../lib/helpers';
import api from '../lib/api';

export default function Admin() {
  const [stats, setStats] = useState(null);
  const [tab, setTab] = useState('dashboard');

  useEffect(() => { api.get('/admin/stats').then((r) => setStats(r.data)).catch(() => setStats(false)); }, []);

  if (stats === null) return <Loader />;
  if (!stats) return <div className="container-x py-20 text-center">Ruxsat yo'q.</div>;

  const cards = [
    ['Foydalanuvchilar', stats.users, '👥', 'from-blue-500/20'],
    ['Kitoblar', stats.books, '📚', 'from-gold-500/20'],
    ['Almashuvlar', stats.exchanges, '🔄', 'from-violet-500/20'],
    ['Daromad', fmtSom(stats.revenue), '💰', 'from-emerald-500/20'],
  ];
  const TABS = [['dashboard', 'Boshqaruv paneli'], ['users', 'Foydalanuvchilar'], ['books', 'Kitoblar'], ['reports', 'Shikoyatlar'], ['premium', 'Premium']];

  return (
    <Page>
      <div className="container-x py-8">
        <h1 className="section-title">Admin panel</h1>
        <p className="text-navy-400 mt-1 mb-6">Platforma boshqaruvi va statistikasi.</p>

        <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
          {TABS.map(([v, l]) => <button key={v} onClick={() => setTab(v)} className={`chip whitespace-nowrap ${tab === v ? 'chip-active' : ''}`}>{l}</button>)}
        </div>

        {tab === 'dashboard' && (
          <>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
              {cards.map(([l, v, icon, grad], i) => (
                <motion.div key={l} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
                  className={`glass rounded-2xl p-6 bg-gradient-to-br ${grad} to-transparent`}>
                  <div className="text-2xl mb-2">{icon}</div>
                  <div className="font-display text-3xl font-extrabold">{v}</div>
                  <div className="text-sm text-navy-400">{l}</div>
                </motion.div>
              ))}
            </div>
            <div className="grid lg:grid-cols-2 gap-5">
              <div className="glass rounded-2xl p-5">
                <h3 className="font-bold mb-3">So'nggi foydalanuvchilar</h3>
                {stats.recentUsers.map((u) => (
                  <div key={u._id} className="flex items-center justify-between py-2 border-b border-white/5 text-sm">
                    <div><p className="font-semibold">{u.name}</p><p className="text-xs text-navy-400">{u.email}</p></div>
                    <span className="text-xs text-navy-400">{u.city}</span>
                  </div>
                ))}
              </div>
              <div className="glass rounded-2xl p-5">
                <h3 className="font-bold mb-3">So'nggi kitoblar</h3>
                {stats.recentBooks.map((b) => (
                  <div key={b._id} className="flex items-center justify-between py-2 border-b border-white/5 text-sm">
                    <div><p className="font-semibold">{b.title}</p><p className="text-xs text-navy-400">{b.author}</p></div>
                    <span className="text-xs text-navy-400">{b.owner?.name}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="grid sm:grid-cols-3 gap-5 mt-5">
              <MiniStat label="Yakunlangan almashuvlar" value={stats.completed} />
              <MiniStat label="Premium foydalanuvchilar" value={stats.premium} />
              <MiniStat label="O'rtacha daromad / user" value={fmtSom(Math.round(stats.revenue / Math.max(stats.users, 1)))} />
            </div>
          </>
        )}

        {tab !== 'dashboard' && (
          <div className="glass rounded-2xl p-10 text-center text-navy-400">
            <div className="text-4xl mb-3">🛠</div>
            <p className="font-bold text-lg capitalize">{TABS.find((t) => t[0] === tab)?.[1]} boshqaruvi</p>
            <p className="text-sm mt-1">Bu bo'lim CRUD interfeysi bilan kengaytiriladi (MVP demo).</p>
          </div>
        )}
      </div>
    </Page>
  );
}

function MiniStat({ label, value }) {
  return (
    <div className="glass rounded-2xl p-5">
      <div className="font-display text-2xl font-extrabold text-gold-600">{value}</div>
      <div className="text-sm text-navy-400">{label}</div>
    </div>
  );
}
