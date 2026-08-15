import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Page from '../components/Page';
import { Loader, EmptyState, Avatar } from '../components/misc';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api from '../lib/api';

const statusMeta = {
  pending: ['Kutilmoqda', 'bg-amber-500/15 text-amber-500'],
  accepted: ['Qabul qilindi', 'bg-blue-500/15 text-blue-500'],
  completed: ['Yakunlandi', 'bg-emerald-500/15 text-emerald-500'],
  rejected: ['Rad etildi', 'bg-rose-500/15 text-rose-500'],
  cancelled: ['Bekor qilindi', 'bg-navy-200 text-navy-500'],
};

export default function Exchanges() {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [list, setList] = useState(null);
  const [filter, setFilter] = useState('all'); // all | incoming | outgoing

  const load = () => api.get('/exchanges').then((r) => setList(r.data)).catch(() => setList([]));
  useEffect(() => { load(); }, []);

  const act = async (ex, status) => {
    await api.put(`/exchanges/${ex._id}`, { status });
    toast(status === 'accepted' ? 'Qabul qilindi! Chat ochildi.' : status === 'completed' ? 'Almashuv yakunlandi 🎉' : 'Yangilandi');
    load();
    if (status === 'accepted') navigate(`/chat/${ex.sender._id}`);
  };

  if (!list) return <Loader />;
  const filtered = list.filter((ex) =>
    filter === 'all' ? true : filter === 'incoming' ? String(ex.receiver._id) === String(user._id) : String(ex.sender._id) === String(user._id)
  );

  return (
    <Page>
      <div className="container-x py-8 max-w-3xl">
        <h1 className="section-title">Almashuvlar</h1>
        <p className="text-navy-400 mt-1 mb-6">Kelgan va yuborilgan so'rovlaringiz.</p>

        <div className="flex gap-2 mb-6">
          {[['all', 'Hammasi'], ['incoming', 'Kelgan'], ['outgoing', 'Yuborilgan']].map(([v, l]) => (
            <button key={v} onClick={() => setFilter(v)} className={`chip ${filter === v ? 'chip-active' : ''}`}>{l}</button>
          ))}
        </div>

        {filtered.length === 0 ? <EmptyState icon="🔄" title="So'rovlar yo'q" sub="Bozordan kitob tanlab so'rov yuboring." /> : (
          <div className="space-y-3">
            {filtered.map((ex) => {
              const incoming = String(ex.receiver._id) === String(user._id);
              const other = incoming ? ex.sender : ex.receiver;
              const [label, color] = statusMeta[ex.status] || ['', ''];
              return (
                <div key={ex._id} className="glass rounded-2xl p-4">
                  <div className="flex items-center gap-3">
                    <Avatar user={other} size="w-11 h-11" />
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold truncate">
                        {incoming ? `${other.name} sizga so'rov yubordi` : `Siz ${other.name}ga so'rov yubordingiz`}
                      </p>
                      <p className="text-sm text-navy-400 truncate">
                        {ex.type === 'exchange' ? '🔄' : ex.type === 'rent' ? '📅' : '💰'} {ex.requestedBook?.title}
                      </p>
                    </div>
                    <span className={`badge-pill ${color}`}>{label}</span>
                  </div>
                  {ex.message && <p className="text-sm text-navy-500 dark:text-navy-300 mt-2 pl-14">"{ex.message}"</p>}

                  <div className="flex gap-2 mt-3 pl-14">
                    {incoming && ex.status === 'pending' && (
                      <>
                        <button onClick={() => act(ex, 'accepted')} className="btn-primary text-sm !py-1.5">✓ Qabul qilish</button>
                        <button onClick={() => act(ex, 'rejected')} className="btn-outline text-sm !py-1.5">✕ Rad etish</button>
                      </>
                    )}
                    {ex.status === 'accepted' && (
                      <>
                        <button onClick={() => navigate(`/chat/${other._id}`)} className="btn-ghost text-sm !py-1.5">💬 Chat</button>
                        <button onClick={() => act(ex, 'completed')} className="btn-primary text-sm !py-1.5">🎉 Yakunlash</button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Page>
  );
}
