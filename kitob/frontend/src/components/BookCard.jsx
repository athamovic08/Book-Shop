import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import BookCover from './BookCover';
import { TYPE_META, priceLabel } from '../lib/helpers';
import { useAuth } from '../context/AuthContext';
import api from '../lib/api';
import { useState } from 'react';

export default function BookCard({ book, index = 0 }) {
  const { user, setUser } = useAuth();
  const t = TYPE_META[book.listingType] || TYPE_META.exchange;
  const wished = user?.wishlist?.some((id) => String(id) === String(book._id));
  const [busy, setBusy] = useState(false);

  const toggleWish = async (e) => {
    e.preventDefault();
    if (!user || busy) return;
    setBusy(true);
    try {
      const { data } = await api.post(`/users/wishlist/${book._id}`);
      setUser((u) => ({ ...u, wishlist: data.wishlist }));
    } finally { setBusy(false); }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.35, delay: (index % 8) * 0.04 }}
    >
      <Link
        to={`/book/${book._id}`}
        className="group glass rounded-2xl overflow-hidden flex flex-col card-hover h-full"
      >
        <div className="relative h-44 overflow-hidden">
          <div className="absolute inset-0 transition-transform duration-500 group-hover:scale-105">
            <BookCover book={book} className="h-full" />
          </div>
          <span className={`absolute top-2.5 right-2.5 badge-pill ${t.color} backdrop-blur`}>
            {t.icon} {t.label}
          </span>
          {user && (
            <button
              onClick={toggleWish}
              className="absolute top-2.5 left-2.5 w-9 h-9 rounded-full grid place-items-center bg-white/80 dark:bg-navy-900/70 backdrop-blur hover:scale-110 transition"
              aria-label="Wishlist"
            >
              <span className={wished ? 'text-rose-500' : 'text-navy-400'}>{wished ? '❤' : '🤍'}</span>
            </button>
          )}
        </div>
        <div className="p-4 flex flex-col flex-1">
          <h3 className="font-bold leading-tight line-clamp-1 group-hover:text-gold-600 transition">{book.title}</h3>
          <p className="text-sm text-navy-400 mb-2">{book.author}</p>
          <div className="flex flex-wrap gap-1.5 text-xs mt-auto">
            <span className="badge-pill bg-navy-100 dark:bg-white/5 text-navy-500">{book.category}</span>
            <span className="badge-pill bg-navy-100 dark:bg-white/5 text-navy-500">📍 {book.city}</span>
          </div>
          <div className="mt-3 flex items-center justify-between">
            <span className={`font-extrabold ${book.listingType === 'exchange' ? 'text-blue-500' : 'text-gold-600'}`}>
              {priceLabel(book)}
            </span>
            <span className="text-xs text-navy-400">⭐ {book.rating}</span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
