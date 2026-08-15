import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import Page from '../components/Page';
import BookCover from '../components/BookCover';
import MiniMap from '../components/MiniMap';
import Modal from '../components/Modal';
import RatingStars from '../components/RatingStars';
import { Loader, Avatar } from '../components/misc';
import { TYPE_META, priceLabel, fmtSom } from '../lib/helpers';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api from '../lib/api';

export default function BookDetail() {
  const { id } = useParams();
  const { user, setUser } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [book, setBook] = useState(null);
  const [modal, setModal] = useState(null); // 'exchange' | 'buy' | 'rent'
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setBook(null);
    api.get(`/books/${id}`).then((r) => setBook(r.data)).catch(() => setBook(false));
  }, [id]);

  if (book === null) return <Loader />;
  if (!book) return <div className="container-x py-20 text-center">Kitob topilmadi.</div>;

  const t = TYPE_META[book.listingType];
  const isOwner = user && String(user._id) === String(book.owner?._id);
  const wished = user?.wishlist?.some((w) => String(w) === String(book._id));

  const toggleWish = async () => {
    if (!user) return navigate('/login');
    const { data } = await api.post(`/users/wishlist/${book._id}`);
    setUser((u) => ({ ...u, wishlist: data.wishlist }));
    toast(data.added ? '❤ Wishlistga qo\'shildi' : 'Wishlistdan olindi');
  };

  const submitRequest = async () => {
    if (!user) return navigate('/login');
    setBusy(true);
    try {
      await api.post('/exchanges', { requestedBook: book._id, type: modal, message });
      toast('So\'rov yuborildi! Egasi bilan chat oching. 💬');
      setModal(null);
      navigate(`/chat/${book.owner._id}`);
    } catch (e) {
      toast(e.response?.data?.message || 'Xatolik', 'error');
    } finally { setBusy(false); }
  };

  const actionLabel = { exchange: '🔄 Almashish so\'rovi', buy: '💰 Sotib olish', rent: '📅 Ijaraga olish' };

  return (
    <Page>
      <div className="container-x py-8">
        <Link to="/marketplace" className="text-sm text-navy-400 hover:text-gold-600">← Bozorga qaytish</Link>

        <div className="grid lg:grid-cols-[1fr_1.3fr] gap-8 mt-4">
          {/* Cover */}
          <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }}>
            <div className="glass rounded-3xl p-4 sticky top-20">
              <div className="aspect-[3/4] rounded-2xl overflow-hidden">
                <BookCover book={book} className="h-full" />
              </div>
              <div className="flex gap-2 mt-4">
                <span className={`badge-pill ${t.color}`}>{t.icon} {t.label}</span>
                <span className="badge-pill bg-navy-100 dark:bg-white/5 text-navy-500">{book.condition}</span>
                <span className="badge-pill bg-navy-100 dark:bg-white/5 text-navy-500">👁 {book.views}</span>
              </div>
            </div>
          </motion.div>

          {/* Info */}
          <div>
            <h1 className="font-display text-3xl md:text-4xl font-extrabold">{book.title}</h1>
            <p className="text-lg text-navy-400 mt-1">{book.author}</p>
            <div className="flex items-center gap-3 mt-3">
              <RatingStars value={book.rating} />
              <span className="text-navy-300">·</span>
              <span className="text-sm text-navy-400">{book.category} · {book.language}</span>
            </div>

            <div className="mt-5 text-3xl font-display font-extrabold text-gold-600">
              {priceLabel(book)}
              {book.listingType === 'rent' && book.price > 0 && (
                <span className="text-sm text-navy-400 font-normal ml-2">(sotib olish: {fmtSom(book.price)})</span>
              )}
            </div>

            <p className="mt-5 text-navy-600 dark:text-navy-300 leading-relaxed">
              {book.description || 'Tavsif kiritilmagan.'}
            </p>

            {/* Actions */}
            {!isOwner && (
              <div className="mt-6 flex flex-wrap gap-3">
                {book.exchangeAvailable && <button onClick={() => setModal('exchange')} className="btn-primary px-6 py-3">🔄 Almashish</button>}
                {book.price > 0 && <button onClick={() => setModal('buy')} className="btn-dark px-6 py-3">💰 Sotib olish</button>}
                {book.rentPrice > 0 && <button onClick={() => setModal('rent')} className="btn-ghost px-6 py-3">📅 Ijaraga olish</button>}
                <button onClick={toggleWish} className="btn-outline px-5 py-3">{wished ? '❤ Saqlangan' : '🤍 Wishlist'}</button>
              </div>
            )}
            {isOwner && <div className="mt-6 glass-soft rounded-xl p-4 text-sm text-navy-400">Bu sizning e'loningiz.</div>}

            {/* Owner */}
            <div className="mt-8 glass rounded-2xl p-5">
              <p className="text-xs uppercase tracking-wide text-navy-400 mb-3">Kitob egasi</p>
              <Link to={`/profile/${book.owner?._id}`} className="flex items-center gap-4 group">
                <Avatar user={book.owner} size="w-14 h-14" />
                <div>
                  <p className="font-bold group-hover:text-gold-600 transition">{book.owner?.name}</p>
                  <p className="text-sm text-navy-400">📍 {book.owner?.city} · ⭐ {book.owner?.rating?.toFixed(1)} ({book.owner?.reviewsCount || 0})</p>
                  <p className="text-xs text-navy-400">{book.owner?.successfulExchanges || 0} muvaffaqiyatli almashuv</p>
                </div>
              </Link>
              {user && !isOwner && (
                <button onClick={() => navigate(`/chat/${book.owner._id}`)} className="btn-ghost w-full mt-4">💬 Xabar yozish</button>
              )}
            </div>

            {/* Map */}
            <div className="mt-6">
              <p className="text-xs uppercase tracking-wide text-navy-400 mb-2">Taxminiy joylashuv (aniq manzil yashirilgan)</p>
              <MiniMap lat={book.lat} lng={book.lng} height="h-64" />
            </div>
          </div>
        </div>
      </div>

      <Modal open={!!modal} onClose={() => setModal(null)} title={actionLabel[modal] || ''}>
        <div className="flex items-center gap-3 mb-4">
          <div className="w-14 h-18 rounded-lg overflow-hidden"><BookCover book={book} className="h-16 w-12" showTitle={false} /></div>
          <div><p className="font-bold">{book.title}</p><p className="text-sm text-navy-400">{priceLabel(book)}</p></div>
        </div>
        <label className="label">Egasiga xabar</label>
        <textarea className="input min-h-[100px]" value={message} onChange={(e) => setMessage(e.target.value)}
          placeholder="Salom! Ushbu kitob bilan qiziqyapman..." />
        <button disabled={busy} onClick={submitRequest} className="btn-primary w-full py-3 mt-4">
          {busy ? 'Yuborilmoqda...' : 'So\'rovni yuborish'}
        </button>
      </Modal>
    </Page>
  );
}
