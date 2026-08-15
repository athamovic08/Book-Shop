import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import Page from '../components/Page';
import BookCard from '../components/BookCard';
import RatingStars from '../components/RatingStars';
import { Loader, EmptyState, Avatar } from '../components/misc';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api from '../lib/api';

const TABS = [['books', 'Kitoblarim'], ['wishlist', 'Wishlist'], ['exchanges', 'Almashuvlar'], ['reviews', 'Sharhlar']];

export default function Profile() {
  const { id } = useParams();
  const { user, setUser } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [tab, setTab] = useState('books');
  const [wishlist, setWishlist] = useState([]);
  const [exchanges, setExchanges] = useState([]);

  const isMe = user && String(user._id) === String(id);

  useEffect(() => {
    setData(null);
    api.get(`/users/${id}`).then((r) => setData(r.data)).catch(() => setData(false));
  }, [id]);

  useEffect(() => {
    if (tab === 'wishlist' && isMe) api.get('/users/me/wishlist').then((r) => setWishlist(r.data)).catch(() => {});
    if (tab === 'exchanges' && isMe) api.get('/exchanges').then((r) => setExchanges(r.data)).catch(() => {});
  }, [tab, isMe]);

  const toggleFollow = async () => {
    if (!user) return navigate('/login');
    const { data: res } = await api.post(`/users/${id}/follow`);
    toast(res.following ? 'Kuzatilmoqda ✓' : 'Kuzatuv bekor qilindi');
    setData((d) => ({ ...d, user: { ...d.user, followers: res.following ? [...d.user.followers, user._id] : d.user.followers.filter((f) => f !== user._id) } }));
  };

  if (data === null) return <Loader />;
  if (!data) return <div className="container-x py-20 text-center">Foydalanuvchi topilmadi.</div>;

  const { user: u, books, reviews } = data;
  const following = user && u.followers?.some((f) => String(f) === String(user._id));

  const stats = [
    ['Reyting', u.rating?.toFixed(1) + '★'], ['Almashuvlar', u.successfulExchanges],
    ['Kitoblar', books.length], ['O\'qilgan', u.booksRead],
  ];

  return (
    <Page>
      {/* Cover header */}
      <div className="h-40 bg-navy-900 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-gold-500/30 to-navy-600/30" />
      </div>
      <div className="container-x -mt-16">
        <div className="glass rounded-3xl p-6">
          <div className="flex flex-col sm:flex-row gap-5 sm:items-end">
            <Avatar user={u} size="w-28 h-28 !rounded-3xl border-4 border-white dark:border-navy-900" />
            <div className="flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="font-display text-2xl font-extrabold">{u.name}</h1>
                {u.premium && <span className="badge-pill bg-gold-500 text-navy-950">👑 Premium</span>}
              </div>
              <p className="text-navy-400 mt-1">📍 {u.city} · <RatingStars value={u.rating} count={u.reviewsCount} size="text-sm" /></p>
              <div className="flex gap-2 mt-2 flex-wrap">
                {u.badges?.map((b) => <span key={b} className="badge-pill bg-navy-100 dark:bg-white/5 text-navy-500">🏅 {b}</span>)}
              </div>
            </div>
            <div>
              {isMe ? (
                <button onClick={() => navigate('/add-book')} className="btn-primary">+ Kitob qo'shish</button>
              ) : (
                <div className="flex gap-2">
                  <button onClick={toggleFollow} className={following ? 'btn-ghost' : 'btn-primary'}>{following ? '✓ Kuzatilmoqda' : '+ Kuzatish'}</button>
                  <button onClick={() => navigate(`/chat/${u._id}`)} className="btn-outline">💬</button>
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-4 gap-3 mt-6">
            {stats.map(([l, v]) => (
              <div key={l} className="glass-soft rounded-2xl p-4 text-center">
                <div className="font-display text-xl md:text-2xl font-extrabold text-gold-600">{v}</div>
                <div className="text-xs text-navy-400">{l}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mt-6 overflow-x-auto pb-1">
          {TABS.map(([v, l]) => (
            <button key={v} onClick={() => setTab(v)} className={`chip whitespace-nowrap ${tab === v ? 'chip-active' : ''}`}>{l}</button>
          ))}
        </div>

        <div className="mt-6 pb-10">
          {tab === 'books' && (books.length ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">{books.map((b, i) => <BookCard key={b._id} book={{ ...b, owner: u }} index={i} />)}</div>
          ) : <EmptyState icon="📚" title="Kitoblar yo'q" sub={isMe ? 'Birinchi kitobingizni qo\'shing.' : ''} />)}

          {tab === 'wishlist' && (isMe ? (wishlist.length ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">{wishlist.map((b, i) => <BookCard key={b._id} book={b} index={i} />)}</div>
          ) : <EmptyState icon="❤" title="Wishlist bo'sh" />) : <EmptyState icon="🔒" title="Wishlist maxfiy" />)}

          {tab === 'exchanges' && (isMe ? (exchanges.length ? (
            <div className="space-y-3">{exchanges.map((ex) => (
              <div key={ex._id} className="glass rounded-2xl p-4 flex items-center gap-3">
                <span className="text-2xl">{ex.type === 'exchange' ? '🔄' : ex.type === 'rent' ? '📅' : '💰'}</span>
                <div className="flex-1">
                  <p className="font-semibold">{ex.requestedBook?.title}</p>
                  <p className="text-xs text-navy-400">{String(ex.sender?._id) === String(user._id) ? `→ ${ex.receiver?.name}` : `← ${ex.sender?.name}`}</p>
                </div>
                <span className={`badge-pill ${statusColor(ex.status)}`}>{statusLabel(ex.status)}</span>
              </div>
            ))}</div>
          ) : <EmptyState icon="🔄" title="Almashuvlar yo'q" />) : <EmptyState icon="🔒" title="Maxfiy" />)}

          {tab === 'reviews' && (reviews.length ? (
            <div className="space-y-3">{reviews.map((r) => (
              <motion.div key={r._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass rounded-2xl p-4">
                <div className="flex items-center gap-3 mb-2">
                  <Avatar user={r.author} size="w-9 h-9" />
                  <div><p className="font-semibold text-sm">{r.author?.name}</p><RatingStars value={r.rating} size="text-xs" /></div>
                </div>
                <p className="text-sm text-navy-500 dark:text-navy-300">{r.comment}</p>
              </motion.div>
            ))}</div>
          ) : <EmptyState icon="⭐" title="Sharhlar yo'q" />)}
        </div>
      </div>
    </Page>
  );
}

const statusColor = (s) => ({ pending: 'bg-amber-500/15 text-amber-500', accepted: 'bg-blue-500/15 text-blue-500', completed: 'bg-emerald-500/15 text-emerald-500', rejected: 'bg-rose-500/15 text-rose-500', cancelled: 'bg-navy-200 text-navy-500' }[s] || '');
const statusLabel = (s) => ({ pending: 'Kutilmoqda', accepted: 'Qabul qilindi', completed: 'Yakunlandi', rejected: 'Rad etildi', cancelled: 'Bekor' }[s] || s);
